import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/fraunces/opsz-italic.css';
import '@fontsource-variable/inter';
import './styles/tokens.css';
import './styles/global.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { prefetchVoice } from './audio/engine';

// Le son de guitare choisi se télécharge dès le démarrage, pour être prêt au premier clic.
prefetchVoice();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Hors-ligne (PWA) : le service worker est enregistré par <UpdateToast> (src/app/UpdateToast.tsx), en production seulement.
