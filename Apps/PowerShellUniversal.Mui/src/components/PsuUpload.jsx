import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { reportError, uploadFiles } from '../api.js';

const progressInterval = 250;

export default function PsuUpload({ id, text, accept, multiple, variant, color, size, icon, iconPosition, hideUploadedFileName, disabled, fullWidth, sx, onUpload, onUploadProgress, node, ref }) {
    const [progress, setProgress] = React.useState(null);
    const [fileNames, setFileNames] = React.useState([]);
    const lastProgress = React.useRef(0);

    const handleChange = async (event) => {
        const input = event.target;
        const files = Array.from(input.files ?? []);
        if (files.length === 0) {
            return;
        }

        setProgress(0);
        lastProgress.current = 0;

        try {
            const values = await uploadFiles(files, (info) => {
                setProgress(info.totalProgress);
                const now = Date.now();
                const final = info.totalProgress >= 100;
                if (onUploadProgress && (final || now - lastProgress.current >= progressInterval)) {
                    lastProgress.current = now;
                    onUploadProgress(info);
                }
            });

            const value = multiple ? values : values[0];
            setFileNames(files.map((file) => file.name));
            node.setValue(value);
            onUpload?.(value);
        } catch (error) {
            reportError(error);
        } finally {
            setProgress(null);
            input.value = '';
        }
    };

    const uploading = progress !== null;
    const iconProps = iconPosition === 'end' ? { endIcon: icon } : { startIcon: icon };

    return (
        <Box ref={ref} id={id} sx={{ display: fullWidth ? 'block' : 'inline-block', ...sx }}>
            <Button
                id={`${id}-button`}
                component="label"
                variant={variant}
                color={color}
                size={size}
                disabled={disabled || uploading}
                fullWidth={fullWidth}
                {...iconProps}
            >
                {text}
                <input id={`${id}-input`} type="file" hidden accept={accept} multiple={multiple} onChange={handleChange} />
            </Button>
            {uploading && <LinearProgress variant="determinate" value={progress} sx={{ mt: 1 }} />}
            {!uploading && !hideUploadedFileName && fileNames.length > 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {fileNames.join(', ')}
                </Typography>
            )}
        </Box>
    );
}
