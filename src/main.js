// CommsLab entry point: styles, every module, then render.
import * as React from 'react';
import * as ReactDOM from 'react-dom/client';
import './styles/utilities.css';
import './styles/theme.css';
import { App } from './all.js';

ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App, null));
