import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const rootEl = document.getElementById('root');
const appTree = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

const isDefaultHome =
  (window.location.pathname === '/' || window.location.pathname === '/index.html') &&
  !window.location.search;

if (rootEl.hasChildNodes() && isDefaultHome) {
  ReactDOM.hydrateRoot(rootEl, appTree);
} else {
  ReactDOM.createRoot(rootEl).render(appTree);
}
