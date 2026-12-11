import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Native DOM props worth exposing; the remaining HTML attributes are reachable through -Props.
const domAllowList = new Set([
    'onClick', 'onDoubleClick', 'onContextMenu', 'onMouseEnter', 'onMouseLeave', 'onKeyDown', 'onKeyUp',
    'onFocus', 'onBlur', 'style', 'className', 'title', 'href', 'target', 'download', 'tabIndex', 'role',
    'aria-label', 'aria-labelledby', 'aria-describedby', 'src', 'alt', 'placeholder', 'autoFocus', 'htmlFor',
    'rel', 'value', 'name', 'type',
]);

const skippedProps = new Set(['ref', 'key', 'id', 'children', 'TransitionComponent']);

function getJsDocDefault(symbol) {
    const tag = symbol.getJsDocTags().find((item) => item.name === 'default');
    return tag ? ts.displayPartsToString(tag.text).trim() : undefined;
}

function isDeprecated(symbol) {
    return symbol.getJsDocTags().some((item) => item.name === 'deprecated');
}

function isFromMui(symbol) {
    return (symbol.declarations ?? []).some((declaration) => /[\\/]@mui[\\/]/.test(declaration.getSourceFile().fileName));
}

function hasCallSignatures(type) {
    return type.getCallSignatures().length > 0;
}

// `string & {}` keeps literal suggestions while accepting any string.
function isStringish(part) {
    return Boolean(part.flags & ts.TypeFlags.StringLike) ||
        (part.isIntersection() && part.types.some((item) => item.flags & ts.TypeFlags.StringLike));
}

function classify(checker, name, type) {
    const text = checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseFullyQualifiedType);
    const parts = type.isUnion() ? type.types : [type];
    const members = parts.filter((part) => !(part.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null | ts.TypeFlags.Void)));

    if (/^on[A-Z]/.test(name) && members.some(hasCallSignatures)) {
        return { kind: 'event', text };
    }

    if (members.length > 0 && members.every((part) => part.flags & ts.TypeFlags.BooleanLike)) {
        return { kind: 'switch', text };
    }

    if (name === 'sx') return { kind: 'object', text };
    if (name === 'role') return { kind: 'string', text };
    if (['style', 'classes', 'slots', 'slotProps'].includes(name) || /Props$/.test(name)) return { kind: 'hashtable', text };
    if (name === 'anchorEl' || name === 'container') return { kind: 'element', text };
    if (name === 'component' || /^[A-Z]\w*Component$/.test(name) || /ElementType/.test(text)) return { kind: 'component', text };

    if (/ReactNode|ReactElement|JSX\.Element/.test(text) && !members.every(hasCallSignatures)) {
        return { kind: 'node', acceptsFunction: members.some(hasCallSignatures), text };
    }

    if (members.length > 0 && members.every(hasCallSignatures)) {
        return { kind: 'function', text };
    }

    if (members.length > 0 && members.every((part) => part.isStringLiteral())) {
        return { kind: 'enum', values: members.map((part) => part.value), text };
    }

    if (members.length > 0 && members.every(isStringish)) {
        const literals = members.filter((part) => part.isStringLiteral()).map((part) => part.value);
        return literals.length > 0 ? { kind: 'string', suggestions: literals, text } : { kind: 'string', text };
    }

    if (members.length > 0 && members.every((part) => part.flags & ts.TypeFlags.NumberLike)) {
        return { kind: 'number', text };
    }

    return { kind: 'object', text };
}

/**
 * Reads the props of each MUI component from the TypeScript declarations of @mui/material.
 * @param {string[]} names Component names exported by @mui/material.
 * @param {Record<string, string>} propTypes Overrides of the Props type expression, keyed by component name.
 */
export function extractProps(names, propTypes = {}) {
    const probeFile = path.join(root, '__mui_probe.ts');
    const lines = ["import * as M from '@mui/material';"];
    for (const name of names) {
        lines.push(`export type P_${name} = ${propTypes[name] ?? `M.${name}Props`};`);
    }

    const source = lines.join('\n');
    const options = {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
        moduleResolution: ts.ModuleResolutionKind.Bundler,
        jsx: ts.JsxEmit.ReactJSX,
        strict: true,
        skipLibCheck: true,
        noEmit: true,
        types: [],
    };

    const host = ts.createCompilerHost(options);
    const getSourceFile = host.getSourceFile.bind(host);
    host.getSourceFile = (fileName, languageVersion, ...rest) => {
        if (path.resolve(fileName) === probeFile) {
            return ts.createSourceFile(fileName, source, languageVersion, true);
        }

        return getSourceFile(fileName, languageVersion, ...rest);
    };
    const fileExists = host.fileExists.bind(host);
    host.fileExists = (fileName) => path.resolve(fileName) === probeFile || fileExists(fileName);
    const readFile = host.readFile.bind(host);
    host.readFile = (fileName) => (path.resolve(fileName) === probeFile ? source : readFile(fileName));

    const program = ts.createProgram([probeFile], options, host);
    const checker = program.getTypeChecker();
    const sourceFile = program.getSourceFile(probeFile);
    const result = {};

    for (const statement of sourceFile.statements) {
        if (!ts.isTypeAliasDeclaration(statement)) continue;

        const component = statement.name.text.slice(2);
        const type = checker.getTypeAtLocation(statement.name);
        const props = [];

        for (const symbol of checker.getPropertiesOfType(type)) {
            const name = symbol.getName();
            const fromMui = isFromMui(symbol);
            if (skippedProps.has(name) || isDeprecated(symbol)) continue;
            if (!fromMui && !domAllowList.has(name)) continue;
            if (/^Unstable_|^unstable_/.test(name)) continue;

            const propType = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, statement));
            // Refs (inputRef, action, popperRef...) cannot cross the wire.
            if (/\bRef(Object)?</.test(checker.typeToString(propType, undefined, ts.TypeFormatFlags.NoTruncation))) continue;

            const description = ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();
            props.push({
                name,
                description,
                default: getJsDocDefault(symbol),
                fromMui,
                ...classify(checker, name, propType),
            });
        }

        const children = checker.getPropertyOfType(type, 'children');
        props.sort((a, b) => a.name.localeCompare(b.name));
        result[component] = { props, hasChildren: Boolean(children) };
    }

    return result;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const names = process.argv.slice(2);
    const result = extractProps(names.length > 0 ? names : ['Button']);
    for (const [component, info] of Object.entries(result)) {
        console.log(`== ${component} (children: ${info.hasChildren})`);
        for (const prop of info.props) {
            const extra = prop.values ? ` [${prop.values.join(',')}]` : prop.suggestions ? ` ~[${prop.suggestions.join(',')}]` : '';
            console.log(`  ${prop.name}: ${prop.kind}${extra}  ${prop.kind === 'object' || prop.kind === 'function' ? prop.text.slice(0, 120) : ''}`);
        }
    }
}
