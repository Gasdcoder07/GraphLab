import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { PrefsProvider, initialLang } from './prefs/PrefsProvider';
import { loadMessages } from './i18n/load';
import '@fontsource/anton/latin-400.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/space-grotesk/latin-400.css';
import '@fontsource/space-grotesk/latin-500.css';
import '@fontsource/space-grotesk/latin-600.css';
import '@fontsource/space-grotesk/latin-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import './styles/tokens.css';
import './styles/tailwind.css';
import './styles/base.css';

const lang = initialLang();
void loadMessages(lang).then((messages) => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <PrefsProvider initial={{ lang, t: messages }}>
        <App />
      </PrefsProvider>
    </StrictMode>,
  );
});
