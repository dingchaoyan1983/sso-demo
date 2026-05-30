import React from 'react';
import ReactDOM from 'react-dom/client';
import LoginPage from './LoginPage';

const params = new URLSearchParams(window.location.search);
const redirectUri = params.get('redirect_uri') || '';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <LoginPage redirectUri={redirectUri} />
  </React.StrictMode>
);
