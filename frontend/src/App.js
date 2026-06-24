import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import LandingPage from './pages/LandingPage';
import AnalyzerPage from './pages/AnalyzerPage';
import FloatingChatbot from './components/FloatingChatbot';
import './styles/globals.css';

function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [language, setLanguage] = useState('en');
  const [analyzedDocText, setAnalyzedDocText] = useState(null);

  useEffect(() => {
    document.documentElement.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    document.title = currentPage === 'analyzer'
      ? 'Analyze Legal Document | Nyaya AI'
      : 'Nyaya AI — India\'s Legal Intelligence Platform';
  }, [currentPage, language]);

  return (
    <div className="app">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#1A1A1A',
            color: '#F5F0E8',
            border: '1px solid rgba(201,168,76,0.3)',
            borderRadius: '10px',
            fontSize: '13px',
            fontFamily: "'Inter', sans-serif",
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
          },
          success: {
            iconTheme: { primary: '#C9A84C', secondary: '#0B0B0B' }
          },
          error: {
            iconTheme: { primary: '#C0392B', secondary: '#F5F0E8' }
          }
        }}
      />

      {currentPage === 'landing' ? (
        <LandingPage
          onStart={() => setCurrentPage('analyzer')}
          language={language}
          setLanguage={setLanguage}
        />
      ) : (
        <AnalyzerPage
          onBack={() => setCurrentPage('landing')}
          language={language}
          setLanguage={setLanguage}
          onDocumentAnalyzed={setAnalyzedDocText}
        />
      )}

      {/* Groq-powered floating chatbot — available on all pages */}
      <FloatingChatbot
        documentText={analyzedDocText}
        language={language}
      />
    </div>
  );
}

export default App;
