import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { findPage } from './seo';
import './index.css';

const { pathname, search, hash } = window.location;
const canonicalPath = findPage(pathname)?.path;
if (canonicalPath && canonicalPath !== pathname) {
  window.history.replaceState(window.history.state, '', canonicalPath + search + hash);
}

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

if (root.dataset.prerenderedPath === (canonicalPath ?? '404')) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
