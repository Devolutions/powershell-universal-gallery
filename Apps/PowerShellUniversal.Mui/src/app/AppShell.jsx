import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import SettingsIcon from '@mui/icons-material/Settings';
import { fetchGet, fetchSend, postEvent, reportError } from '../api.js';
import { apiPath, dashboardId } from '../config.js';
import { isDescriptor, renderContent } from '../render.jsx';
import { matchRoute, navigate, toBrowserPath } from '../router.js';
import PsuColorSchemeToggle from '../components/PsuColorSchemeToggle.jsx';
import PsuIcon from '../components/PsuIcon.jsx';
import { useApp } from './context.js';
import { hasAccess, isAdministrator, toArray } from './pages.js';
import { useEndpoint } from './useEndpoint.js';

const drawerWidth = 260;

function isVisible(item, roles) {
    if (isDescriptor(item)) {
        return true;
    }

    return item?.type === 'navItem' && hasAccess(item.role, roles);
}

function renderIcon(icon) {
    if (!icon) {
        return null;
    }

    return typeof icon === 'string' ? <PsuIcon icon={icon} /> : renderContent(icon);
}

function isPlainClick(event) {
    return event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
}

function NavigationItem({ item, depth, path, roles, onNavigate }) {
    const children = toArray(item.children).filter((child) => isVisible(child, roles));
    const hasChildren = children.length > 0;
    const hasAction = Boolean(item.url || item.href || item.onClick);
    const [open, setOpen] = React.useState(Boolean(item.expanded));
    const selected = Boolean(item.url && matchRoute(item.url, path));

    const linkProps = {};
    if (item.url || item.href) {
        linkProps.component = 'a';
        linkProps.href = item.url ? toBrowserPath(item.url) : item.href;
        if (item.openInNewWindow) {
            linkProps.target = '_blank';
            linkProps.rel = 'noopener noreferrer';
        }
    }

    const handleClick = (event) => {
        if (!hasAction) {
            setOpen((value) => !value);
            return;
        }

        if (item.onClick?.$event) {
            postEvent(item.onClick.$event);
        }

        if (item.url && !item.openInNewWindow) {
            if (!isPlainClick(event)) {
                return;
            }

            event.preventDefault();
            navigate(item.url);
        }

        onNavigate?.();
    };

    const toggle = (event) => {
        event.preventDefault();
        event.stopPropagation();
        setOpen((value) => !value);
    };

    let expandControl = null;
    if (hasChildren) {
        const ExpandIcon = open ? ExpandLessIcon : ExpandMoreIcon;
        expandControl = hasAction ? (
            <IconButton size="small" edge="end" aria-label={open ? `Collapse ${item.text}` : `Expand ${item.text}`} onClick={toggle} onMouseDown={(event) => event.stopPropagation()}>
                <ExpandIcon fontSize="small" />
            </IconButton>
        ) : (
            <ExpandIcon fontSize="small" />
        );
    }

    const icon = renderIcon(item.icon);

    return (
        <>
            <ListItemButton
                {...linkProps}
                id={item.id}
                selected={selected}
                disabled={Boolean(item.disabled)}
                aria-expanded={hasChildren && !hasAction ? open : undefined}
                onClick={handleClick}
                sx={{ pl: 2 + depth * 2 }}
            >
                {icon && <ListItemIcon sx={{ minWidth: 40 }}>{icon}</ListItemIcon>}
                <ListItemText primary={item.text} secondary={item.secondaryText} />
                {expandControl}
            </ListItemButton>
            {hasChildren && (
                <Collapse in={open} timeout="auto" unmountOnExit>
                    <NavigationList items={children} depth={depth + 1} path={path} roles={roles} onNavigate={onNavigate} />
                </Collapse>
            )}
        </>
    );
}

function NavigationList({ items, depth = 0, path, roles, onNavigate }) {
    return (
        <List component="div" disablePadding={depth > 0} sx={depth === 0 ? { py: 1 } : undefined}>
            {items.map((item, index) => {
                const key = item.id ?? index;
                if (isDescriptor(item)) {
                    return <React.Fragment key={key}>{renderContent(item)}</React.Fragment>;
                }

                return <NavigationItem key={key} item={item} depth={depth} path={path} roles={roles} onNavigate={onNavigate} />;
            })}
        </List>
    );
}

function UserMenu({ user, roles, hasMenu }) {
    const [anchor, setAnchor] = React.useState(null);
    const menu = useEndpoint('DashboardMenu', '', hasMenu && Boolean(anchor));
    const isAdmin = isAdministrator(roles);
    const close = () => setAnchor(null);

    const restart = async () => {
        close();
        try {
            await fetchSend('PUT', `/api/v1/dashboard/${dashboardId}/status/restart`);
        } catch (error) {
            reportError(error);
        }
    };

    const signOut = async () => {
        close();
        try {
            await fetchGet('/api/v1/signout');
        } catch (error) {
            console.error('Signing out failed.', error);
        }

        window.location.href = `${apiPath}/login?returnUrl=${encodeURIComponent(window.location.pathname)}`;
    };

    const menuContent = hasMenu && menu.content ? renderContent(menu.content) : null;

    return (
        <>
            <Button
                color="inherit"
                startIcon={<AccountCircleIcon />}
                aria-haspopup="menu"
                aria-expanded={Boolean(anchor)}
                onClick={(event) => setAnchor(event.currentTarget)}
                sx={{ ml: 1, textTransform: 'none', maxWidth: 240 }}
            >
                <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user}
                </Box>
            </Button>
            <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
                {menuContent && <Box sx={{ px: 1, pb: 1 }}>{menuContent}</Box>}
                {menuContent && <Divider />}
                {isAdmin && (
                    <MenuItem dense component="a" href={`${apiPath}/admin`}>
                        <ListItemIcon>
                            <SettingsIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>Admin Console</ListItemText>
                    </MenuItem>
                )}
                {isAdmin && (
                    <MenuItem dense onClick={restart}>
                        <ListItemIcon>
                            <RestartAltIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>Restart</ListItemText>
                    </MenuItem>
                )}
                <MenuItem dense onClick={signOut}>
                    <ListItemIcon>
                        <LogoutIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Sign Out</ListItemText>
                </MenuItem>
            </Menu>
        </>
    );
}

function useElementHeight(ref) {
    const [height, setHeight] = React.useState(0);

    React.useLayoutEffect(() => {
        const element = ref.current;
        if (!element) {
            setHeight(0);
            return undefined;
        }

        setHeight(element.offsetHeight);
        const observer = new ResizeObserver(() => setHeight(element.offsetHeight));
        observer.observe(element);
        return () => observer.disconnect();
    });

    return height;
}

function useNavigation(settings) {
    const { app, pages, roles } = useApp();
    const pageEndpoint = useEndpoint(settings.navigationEndpoint, settings.query, Boolean(settings.navigationEndpoint));
    const appEndpoint = useEndpoint('DashboardLoadNavigation', '', !settings.navigationEndpoint && !settings.navigation && Boolean(app.loadNavigation));

    let items;
    if (settings.navigationEndpoint) {
        items = pageEndpoint.content;
    } else if (settings.navigation) {
        items = settings.navigation;
    } else if (app.loadNavigation) {
        items = appEndpoint.content;
    } else if (app.navigation) {
        items = app.navigation;
    } else {
        items = pages
            .filter((page) => !page.url.includes(':') && hasAccess(page.role, roles))
            .map((page) => ({ type: 'navItem', id: `nav-${page.id}`, text: page.name, url: page.url, icon: page.icon }));
    }

    return toArray(items).filter((item) => isVisible(item, roles));
}

// The header and navigation drawer around the pages. It stays mounted while the user moves between pages.
export default function AppShell({ settings, children }) {
    const { app, user, roles } = useApp();
    const theme = useTheme();
    const desktop = useMediaQuery(theme.breakpoints.up('md'), { noSsr: true });
    const path = settings.path;
    const headerRef = React.useRef(null);
    const headerHeight = useElementHeight(headerRef);
    const [drawerOpen, setDrawerOpen] = React.useState(false);

    const items = useNavigation(settings);
    const pageHeader = useEndpoint(settings.headerContentEndpoint, settings.query, Boolean(settings.headerContentEndpoint));
    const appHeader = useEndpoint('DashboardHeaderContent', '', !settings.headerContentEndpoint && Boolean(app.headerContent));
    const headerContent = settings.headerContentEndpoint ? pageHeader.content : appHeader.content;

    React.useEffect(() => {
        setDrawerOpen(false);
    }, [path]);

    if (settings.blank) {
        return <Box component="main">{children}</Box>;
    }

    const showNavigation = !settings.hideNavigation && items.length > 0;
    const permanent = showNavigation && settings.navigationLayout === 'permanent' && desktop;
    const temporary = showNavigation && !permanent;
    const position = settings.headerPosition || 'sticky';
    const offset = position === 'fixed' || position === 'absolute';
    const drawerTop = position === 'sticky' || position === 'fixed' ? headerHeight : 0;
    const navigation = <NavigationList items={items} path={path} roles={roles} onNavigate={temporary ? () => setDrawerOpen(false) : undefined} />;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <AppBar
                ref={headerRef}
                position={position}
                sx={{
                    zIndex: (current) => current.zIndex.drawer + 1,
                    color: settings.headerColor || undefined,
                    bgcolor: settings.headerBackgroundColor || undefined,
                }}
            >
                <Toolbar>
                    {temporary && (
                        <IconButton color="inherit" edge="start" aria-label="Open navigation" onClick={() => setDrawerOpen(true)} sx={{ mr: 1 }}>
                            <MenuIcon />
                        </IconButton>
                    )}
                    {settings.logo && <Box component="img" src={settings.logo} alt="" sx={{ height: 40, mr: 2 }} />}
                    <Typography variant="h6" component="div" noWrap sx={{ flexGrow: 1, minWidth: 0 }}>
                        {settings.title}
                    </Typography>
                    {headerContent && renderContent(headerContent)}
                    {!app.disableColorSchemeToggle && <PsuColorSchemeToggle />}
                    {!settings.hideUserName && user && <UserMenu user={user} roles={roles} hasMenu={Boolean(app.menu)} />}
                </Toolbar>
            </AppBar>
            {offset && <Box sx={{ height: `${headerHeight}px`, flexShrink: 0 }} />}
            <Box sx={{ display: 'flex', flexGrow: 1, minHeight: 0 }}>
                {permanent && (
                    <Drawer
                        variant="permanent"
                        sx={{
                            width: drawerWidth,
                            flexShrink: 0,
                            '& .MuiDrawer-paper': {
                                width: drawerWidth,
                                boxSizing: 'border-box',
                                position: 'sticky',
                                top: `${drawerTop}px`,
                                height: `calc(100vh - ${drawerTop}px)`,
                                overflowY: 'auto',
                            },
                        }}
                    >
                        <nav aria-label="Main navigation">{navigation}</nav>
                    </Drawer>
                )}
                <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: 2 }}>
                    {children}
                </Box>
            </Box>
            {temporary && (
                <Drawer
                    variant="temporary"
                    open={drawerOpen}
                    onClose={() => setDrawerOpen(false)}
                    sx={{ zIndex: (current) => current.zIndex.drawer + 2 }}
                    slotProps={{ paper: { sx: { width: drawerWidth } } }}
                >
                    <nav aria-label="Main navigation">
                        {app.title && (
                            <List disablePadding>
                                <ListItem>
                                    <ListItemText primary={app.title} slotProps={{ primary: { variant: 'h6', noWrap: true } }} />
                                </ListItem>
                            </List>
                        )}
                        {app.title && <Divider />}
                        {navigation}
                    </nav>
                </Drawer>
            )}
        </Box>
    );
}
