import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GalleryApp } from './GalleryApp';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <GalleryApp />
    </StrictMode>,
  );
}
