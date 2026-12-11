import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import { createRoot } from 'react-dom/client';
import './feedback.jsx';
import './theme.jsx';
import App from './app/App.jsx';
import components from './components/index.js';
import { defineComponents } from './render.jsx';

defineComponents(components);

// StrictMode is not used: it would start the hub connection twice.
createRoot(document.getElementById('root')).render(<App />);