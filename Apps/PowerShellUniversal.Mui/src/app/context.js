import * as React from 'react';

// The bootstrap data of the app: its definition, the pages and the signed-in user.
export const AppContext = React.createContext(null);

export function useApp() {
    return React.useContext(AppContext);
}
