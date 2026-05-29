import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SystemProvider } from './context/SystemContext';
import { LanguageProvider } from './i18n/LanguageContext';
import './index.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <SystemProvider>
        <App />
      </SystemProvider>
    </LanguageProvider>
  </StrictMode>,
);
