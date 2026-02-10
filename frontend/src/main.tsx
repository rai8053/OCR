
import React from 'react';
// Fix: Importing App from the root directory as the local ./App file is a placeholder.
// @ts-ignore
import App from '../../App';

export const MainApp = () => (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
