import * as React from 'react';

const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

export default function PsuElement({ id, tag, attributes, children, ref }) {
    const type = tag || 'div';
    const props = { ...(attributes ?? {}), id, ref };

    if (voidTags.has(String(type).toLowerCase())) {
        return React.createElement(type, props);
    }

    return React.createElement(type, props, children);
}
