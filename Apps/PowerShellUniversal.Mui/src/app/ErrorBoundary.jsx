import * as React from 'react';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';

// Catches render errors outside a component descriptor, such as in the shell or in a page's layout.
export default class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { error: null };
    }

    static getDerivedStateFromError(error) {
        return { error };
    }

    componentDidCatch(error, info) {
        console.error('The app failed to render.', error, info?.componentStack);
    }

    render() {
        if (this.state.error) {
            return (
                <Alert severity="error" sx={{ m: 2 }}>
                    <AlertTitle>Error rendering component</AlertTitle>
                    {String(this.state.error?.message ?? this.state.error)}
                </Alert>
            );
        }

        return this.props.children;
    }
}
