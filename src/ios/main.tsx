import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SystemProvider } from '../context/SystemContext';
import { LanguageProvider } from '../i18n/LanguageContext';
import { IosApp } from './IosApp';
import '../index.css';
import './ios.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <SystemProvider>
        <IosApp />
      </SystemProvider>
    </LanguageProvider>
  </StrictMode>,
);
