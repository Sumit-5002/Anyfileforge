import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app/App.jsx'
import { AuthProvider } from './contexts/AuthContext'
import { ModeProvider } from './contexts/ModeContext'
import { BrowserRouter as Router } from 'react-router-dom';
import i18n from './config/i18n';
import './styles/index.css'
import './pwa/registerSW'

document.documentElement.lang = i18n.resolvedLanguage || i18n.language || 'en';
i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
});
document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <ModeProvider>
        <Router>
          <App />
        </Router>
      </ModeProvider>
    </AuthProvider>
  </React.StrictMode>,
)
