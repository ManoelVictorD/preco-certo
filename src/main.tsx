// Frame-buster (ESP-12/A127): o GitHub Pages nao permite header de
// seguranca e frame-ancestors nao vale em CSP via meta; se a pagina
// estiver em iframe de terceiros, ela assume o topo. O try/catch
// mantem o console silencioso em iframe sandboxed.
try {
  const topo = window.top;
  if (topo !== null && topo !== window.self) {
    topo.location.href = window.self.location.href;
  }
} catch {
  /* iframe sandboxed sem allow-top-navigation: segue local */
}

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/inter';
import './index.css';
import App from './App';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
