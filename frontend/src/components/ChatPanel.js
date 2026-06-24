import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, Mic, MicOff, Send, User, Volume2, VolumeX, X } from 'lucide-react';
import axios from 'axios';
import { API_BASE } from '../config';
import useSpeech from '../hooks/useSpeech';

const suggestedQuestions = {
  en: [
    'What are my rights?',
    'What deadline should I follow?',
    'What happens if I ignore this?',
    'Do I need a lawyer?'
  ],
  hi: [
    'मेरे क्या अधिकार हैं?',
    'मुझे कौन सी समय सीमा माननी है?',
    'अगर मैं इसे नज़रअंदाज़ करूँ तो क्या होगा?',
    'क्या मुझे वकील की ज़रूरत है?'
  ]
};

export default function ChatPanel({ documentText, language, onClose }) {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: language === 'hi'
      ? 'नमस्ते! आप इस दस्तावेज़ के बारे में बोलकर या लिखकर कुछ भी पूछ सकते हैं।'
      : 'Hi! Ask anything about this document by voice or typing. I will answer in simple language.'
  }]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const { speak, stop, speakingId, isSupported } = useSpeech();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (value) => {
    const question = (value || input).trim();
    if (!question || isLoading) return;

    setInput('');
    setMessages(previous => [...previous, { role: 'user', content: question }]);
    setIsLoading(true);

    try {
      const chatHistory = messages.slice(1).map(message => ({
        role: message.role,
        content: message.content
      }));
      const response = await axios.post(`${API_BASE}/chat`, {
        documentText,
        question,
        chatHistory,
        language
      }, { timeout: 90000 });

      const assistantMessage = {
        role: 'assistant',
        content: response.data.answer,
        laws: response.data.relevantLaws
      };
      setMessages(previous => [...previous, assistantMessage]);
      if (autoSpeak) speak(assistantMessage.content, language, `document-${Date.now()}`);
    } catch (error) {
      setMessages(previous => [...previous, {
        role: 'assistant',
        content: language === 'hi'
          ? 'माफ़ कीजिए, उत्तर नहीं मिल सका। कृपया दोबारा कोशिश करें।'
          : 'Sorry, I could not get an answer. Please try again.'
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      window.alert('Voice input is supported in Chrome and Edge.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.onresult = event => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const suggestions = suggestedQuestions[language] || suggestedQuestions.en;

  return (
    <div className="glass-card document-chat-panel">
      <div className="chat-panel-header">
        <div>
          <strong>{language === 'hi' ? 'दस्तावेज़ से बात करें' : 'Talk with your document'}</strong>
          <span>● {language === 'hi' ? 'आवाज़ और टाइपिंग चालू' : 'Voice and typing ready'}</span>
        </div>
        <div className="chat-header-actions">
          {isSupported && (
            <button
              className={autoSpeak ? 'is-active' : ''}
              onClick={() => {
                setAutoSpeak(value => !value);
                stop();
              }}
              title="Automatically speak bot answers"
            >
              {autoSpeak ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
          )}
          <button onClick={onClose} title="Close chat"><X size={16} /></button>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((message, index) => (
          <motion.div
            key={`${message.role}-${index}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`chat-row ${message.role}`}
          >
            <div className="chat-avatar">
              {message.role === 'user' ? <User size={14} /> : <Bot size={14} />}
            </div>
            <div className="chat-message-wrap">
              <div className="chat-bubble">{message.content}</div>
              {message.role === 'assistant' && isSupported && (
                <button
                  className="speak-message"
                  onClick={() => speakingId === `message-${index}`
                    ? stop()
                    : speak(message.content, language, `message-${index}`)}
                >
                  {speakingId === `message-${index}`
                    ? <VolumeX size={12} />
                    : <Volume2 size={12} />}
                  {speakingId === `message-${index}` ? 'Stop' : 'Listen'}
                </button>
              )}
              {message.laws?.length > 0 && (
                <div className="law-chips">
                  {message.laws.map((law, lawIndex) => (
                    <span key={`${law.section}-${lawIndex}`}>{law.section}</span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {isLoading && (
          <div className="chat-row assistant">
            <div className="chat-avatar"><Bot size={14} /></div>
            <div className="typing-dots"><i /><i /><i /></div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {messages.length <= 2 && (
        <div className="chat-suggestions">
          {suggestions.map(question => (
            <button key={question} onClick={() => sendMessage(question)}>{question}</button>
          ))}
        </div>
      )}

      <div className="chat-input-row">
        <button
          className={isListening ? 'voice-button listening' : 'voice-button'}
          onClick={toggleVoiceInput}
          title={isListening ? 'Stop listening' : 'Ask by voice'}
        >
          {isListening ? <MicOff size={16} /> : <Mic size={16} />}
        </button>
        <input
          value={input}
          onChange={event => setInput(event.target.value)}
          onKeyDown={event => event.key === 'Enter' && sendMessage()}
          placeholder={language === 'hi'
            ? 'बोलें या अपना सवाल लिखें...'
            : 'Speak or type your question...'}
        />
        <button
          className="send-button"
          onClick={() => sendMessage()}
          disabled={!input.trim() || isLoading}
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
