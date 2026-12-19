import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/source-serif-4/wght-italic.css';
import '@fontsource-variable/inter';
import './gesetzbuch.css';
import GesetzbuchApp from './GesetzbuchApp.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GesetzbuchApp />
  </React.StrictMode>
);
