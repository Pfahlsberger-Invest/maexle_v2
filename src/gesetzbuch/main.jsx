import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/source-serif-4/wght-italic.css';
import '@fontsource-variable/inter';
import './gesetzbuch.css';
import GesetzbuchApp from './GesetzbuchApp.jsx';

const root = document.getElementById('root');
const app = (
  <React.StrictMode>
    <GesetzbuchApp />
  </React.StrictMode>
);

// Im Build ist der Inhalt vorgerendert (scripts/prerender.mjs) und wird nur noch hydriert.
if (root.firstElementChild) {
  ReactDOM.hydrateRoot(root, app);
} else {
  ReactDOM.createRoot(root).render(app);
}
