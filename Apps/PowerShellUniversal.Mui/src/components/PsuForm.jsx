import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { fetchSend, getErrorMessage, isErrorResult, logErrorResult, reportError } from '../api.js';
import { register } from '../registry.js';
import { FormContext, renderContent } from '../render.jsx';

const validationDelay = 300;
const ignoredInputTypes = new Set(['button', 'submit', 'reset', 'file', 'checkbox', 'radio']);

function unwrap(result) {
    return Array.isArray(result) && result.length === 1 ? result[0] : result;
}

function hasOutput(result) {
    if (result === null || result === undefined || result === '') {
        return false;
    }

    return !Array.isArray(result) || result.length > 0;
}

function eventUrl(name, form) {
    return `/api/internal/component/element/${encodeURIComponent(name)}${form ? '?form=true' : ''}`;
}

export default function PsuForm({ id, submitText, cancelText, buttonVariant, disableSubmitOnEnter, resetOnSubmit, hideSubmit, loadingComponent, onCancel, node, children, ref }) {
    const fields = React.useRef(new Map());
    const submittingRef = React.useRef(false);
    const [validation, setValidation] = React.useState({ valid: true, message: null });
    const [submitting, setSubmitting] = React.useState(false);
    const [output, setOutput] = React.useState(null);
    const validationVersion = React.useRef(0);
    const validationTimer = React.useRef();

    const submitEvent = node.props.onSubmit?.$event;
    const validateEvent = node.props.onValidate?.$event;
    const validateRef = React.useRef();

    const getValues = React.useCallback(() => {
        const values = {};
        for (const [fieldId, field] of fields.current) {
            const value = field.get();
            values[fieldId] = value === undefined ? null : value;
        }

        return values;
    }, []);

    const validate = React.useCallback(async () => {
        if (!validateEvent) {
            return true;
        }

        const current = ++validationVersion.current;
        let next;
        try {
            const result = await fetchSend('POST', eventUrl(validateEvent), getValues());
            if (isErrorResult(result)) {
                next = { valid: false, message: getErrorMessage(result) };
            } else {
                const item = unwrap(result);
                const invalid = item !== null && typeof item === 'object' && item.valid === false;
                next = invalid ? { valid: false, message: item.validationError ?? null } : { valid: true, message: null };
            }
        } catch (error) {
            next = { valid: false, message: error.message };
        }

        if (current === validationVersion.current) {
            setValidation(next);
        }

        return next.valid;
    }, [validateEvent, getValues]);

    validateRef.current = validate;

    const context = React.useMemo(() => ({
        register(fieldId, field) {
            fields.current.set(fieldId, field);
            return () => {
                if (fields.current.get(fieldId) === field) {
                    fields.current.delete(fieldId);
                }
            };
        },
        changed() {
            clearTimeout(validationTimer.current);
            validationTimer.current = setTimeout(() => validateRef.current?.(), validationDelay);
        },
    }), []);

    React.useEffect(() => () => clearTimeout(validationTimer.current), []);

    React.useEffect(() => {
        if (validateEvent) {
            // Fields register in their own effects, which run before this one.
            validate();
        }
    }, [validateEvent, validate]);

    const submit = React.useCallback(async ({ skipValidation } = {}) => {
        if (!submitEvent || submittingRef.current) {
            return;
        }

        submittingRef.current = true;
        setSubmitting(true);
        try {
            if (validateEvent && !skipValidation && !(await validate())) {
                return;
            }

            const result = await fetchSend('POST', eventUrl(submitEvent, true), getValues());
            if (isErrorResult(result)) {
                logErrorResult(result);
                return;
            }

            if (hasOutput(result) && (typeof result === 'object')) {
                setOutput(result);
                return;
            }

            if (resetOnSubmit) {
                for (const field of fields.current.values()) {
                    field.reset?.();
                }
            }
        } catch (error) {
            reportError(error);
        } finally {
            submittingRef.current = false;
            setSubmitting(false);
        }
    }, [submitEvent, validateEvent, validate, getValues, resetOnSubmit]);

    React.useEffect(() => register(id, (type, data) => {
        switch (type) {
            case 'testForm':
                validate();
                return true;
            case 'submitForm':
                submit({ skipValidation: !data?.validate });
                return true;
            default:
                return undefined;
        }
    }), [id, validate, submit]);

    const handleKeyDown = (event) => {
        if (disableSubmitOnEnter || event.key !== 'Enter' || event.defaultPrevented) {
            return;
        }

        const target = event.target;
        if (target?.tagName !== 'INPUT' || ignoredInputTypes.has(String(target.type).toLowerCase())) {
            return;
        }

        event.preventDefault();
        if (!submitting && validation.valid) {
            submit();
        }
    };

    if (output !== null) {
        return (
            <Box ref={ref} id={id}>
                {renderContent(output)}
            </Box>
        );
    }

    const showLoading = submitting && loadingComponent;

    return (
        <FormContext.Provider value={context}>
            <Box
                ref={ref}
                id={id}
                component="form"
                noValidate
                onSubmit={(event) => event.preventDefault()}
                onKeyDown={handleKeyDown}
            >
                {showLoading && loadingComponent}
                <Box sx={{ display: showLoading ? 'none' : 'block' }}>
                    {children}
                    {!validation.valid && validation.message && (
                        <Typography id={`${id}-validationError`} variant="body2" color="error" sx={{ mt: 1, whiteSpace: 'pre-line' }}>
                            {validation.message}
                        </Typography>
                    )}
                    {(!hideSubmit || onCancel) && (
                        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                            {!hideSubmit && (
                                <Button
                                    id={`${id}-submit`}
                                    type="button"
                                    variant={buttonVariant}
                                    disabled={submitting || !validation.valid}
                                    onClick={() => submit()}
                                    startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : undefined}
                                >
                                    {submitText}
                                </Button>
                            )}
                            {onCancel && (
                                <Button id={`${id}-cancel`} type="button" variant="text" disabled={submitting} onClick={() => onCancel()}>
                                    {cancelText}
                                </Button>
                            )}
                        </Stack>
                    )}
                </Box>
            </Box>
        </FormContext.Provider>
    );
}
