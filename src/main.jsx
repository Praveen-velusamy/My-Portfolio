import React from 'react';
import ReactDOM from 'react-dom/client';
import AppNav from './AppNav';

const container = document.getElementById('pill-nav-root');
if (container) {
  const root = ReactDOM.createRoot(container);
  root.render(
    <React.StrictMode>
      <AppNav />
    </React.StrictMode>
  );
}
