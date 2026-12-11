import * as React from 'react';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useColorScheme } from '@mui/material/styles';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import SettingsBrightnessIcon from '@mui/icons-material/SettingsBrightness';

const labels = { light: 'Light', dark: 'Dark', system: 'System' };
const icons = { light: LightModeIcon, dark: DarkModeIcon, system: SettingsBrightnessIcon };

export default function PsuColorSchemeToggle({ id, ref, variant = 'icon', includeSystem = false, size = 'medium', color = 'inherit', sx }) {
    const { mode, systemMode, setMode, allColorSchemes } = useColorScheme();

    if (!mode || (Array.isArray(allColorSchemes) && allColorSchemes.length < 2)) {
        return null;
    }

    const modes = includeSystem ? ['light', 'system', 'dark'] : ['light', 'dark'];

    if (variant === 'buttons') {
        const toggleColor = color === 'inherit' || color === 'default' ? 'standard' : color;
        return (
            <ToggleButtonGroup
                id={id}
                ref={ref}
                exclusive
                size={size}
                color={toggleColor}
                sx={sx}
                value={mode}
                aria-label="Color scheme"
                onChange={(event, value) => value && setMode(value)}
            >
                {modes.map((item) => {
                    const Icon = icons[item];
                    return (
                        <ToggleButton key={item} value={item} aria-label={labels[item]}>
                            <Icon fontSize={size === 'large' ? 'medium' : 'small'} sx={{ mr: 1 }} />
                            {labels[item]}
                        </ToggleButton>
                    );
                })}
            </ToggleButtonGroup>
        );
    }

    // System only counts as its own step when it is included, otherwise the next step follows the resolved scheme.
    const current = includeSystem || mode !== 'system' ? mode : (systemMode ?? 'light');
    const next = modes[(modes.indexOf(current) + 1) % modes.length];
    const Icon = icons[mode] ?? SettingsBrightnessIcon;

    return (
        <Tooltip title={`${labels[mode] ?? mode} mode. Switch to ${labels[next].toLowerCase()} mode`}>
            <IconButton id={id} ref={ref} size={size} color={color} sx={sx} aria-label={`Switch to ${labels[next].toLowerCase()} mode`} onClick={() => setMode(next)}>
                <Icon fontSize="inherit" />
            </IconButton>
        </Tooltip>
    );
}
