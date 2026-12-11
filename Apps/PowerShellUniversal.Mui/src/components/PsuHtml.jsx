import * as React from 'react';
import Box from '@mui/material/Box';

// The markup is not sanitized; New-MUIHtml documents that it must not contain untrusted input.
export default function PsuHtml({ id, html, tag, sx, ref }) {
    return <Box ref={ref} id={id} component={tag || 'div'} sx={sx} dangerouslySetInnerHTML={{ __html: html ?? '' }} />;
}
