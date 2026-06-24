import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Mic, MicOff, Trash2, ChevronDown, Volume2, VolumeX, Scale } from 'lucide-react';
import axios from 'axios';
import { API_BASE } from '../config';
import useSpeech from '../hooks/useSpeech';

const WELCOME = {
  role: 'assistant',
  content: `🙏 **नमस्ते! Welcome to Nyaya AI!**\n\nमैं आपका कानूनी सहायक हूं। I'm your personal legal assistant.\n\nआप मुझसे पूछ सकते हैं / You can ask me about:\n• 📋 Legal notices & FIRs / कानूनी नोटिस और FIR\n• ⚖️ Your rights under Indian law / आपके अधिकार\n• 🏠 Property & rent issues / संपत्ति और किराया\n• 👨‍👩‍👧 Family law matters / पारिवारिक कानून\n• 💼 Labour & employment / श्रम और रोज़गार\n• 🔍 Consumer complaints / उपभोक्ता शिकायत\n\n**Hindi या English दोनों में बात करें!**`,
  isWelcome: true
};

const QUICK_QS = [
  { label: 'My Rights?', labelHi: 'मेरे अधिकार?', q: 'What are my basic legal rights as an Indian citizen?' },
  { label: 'Got FIR?',   labelHi: 'FIR मिली?',     q: 'I received an FIR notice. What should I do?' },
  { label: 'Legal Notice?', labelHi: 'नोटिस मिला?', q: 'I received a legal notice. What are my options?' },
  { label: 'Consumer Help', labelHi: 'उपभोक्ता', q: 'How to file a consumer complaint in India?' },
];

function fmt(text) {
  return text.split('\n').map((line, i, arr) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <span key={i}>
        {parts.map((p, j) =>
          p.startsWith('**') && p.endsWith('**')
            ? <strong key={j}>{p.slice(2, -2)}</strong>
            : <span key={j}>{p}</span>
        )}
        {i < arr.length - 1 && <br />}
      </span>
    );
  });
}

export default function FloatingChatbot({ documentText = null, language = 'auto' }) {
  const [isOpen, setIsOpen]       = useState(false);
  const [messages, setMessages]   = useState([WELCOME]);
  const [input, setInput]         = useState('');
  const [loading, setLoading]     = useState(false);
  const [listening, setListening] = useState(false);
  const [showQuick, setShowQuick] = useState(true);
  const [unread, setUnread]       = useState(0);
  const endRef    = useRef(null);
  const inputRef  = useRef(null);
  const srRef     = useRef(null);
  const { speak, stop, speakingId, isSupported } = useSpeech();

  useEffect(() => {
    if (isOpen) { setUnread(0); setTimeout(() => inputRef.current?.focus(), 280); }
  }, [isOpen]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async (text) => {
    const q = (text || input).trim();
    if (!q || loading) return;
    setInput(''); setShowQuick(false);
    setMessages(p => [...p, { role: 'user', content: q }]);
    setLoading(true);
    try {
      const history = messages.filter(m => !m.isWelcome).map(m => ({ role: m.role, content: m.content }));
      const { data } = await axios.post(`${API_BASE}/groq-chat`, {
        message: q, chatHistory: history, documentContext: documentText, language
      });
      setMessages(p => [...p, { role: 'assistant', content: data.reply }]);
      if (!isOpen) setUnread(u => u + 1);
    } catch {
      setMessages(p => [...p, { role: 'assistant', content: '❌ माफ़ करें / Sorry — something went wrong. Please try again.' }]);
    }
    setLoading(false);
  };

  const clearChat = () => { stop(); setMessages([WELCOME]); setShowQuick(true); };

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert('Voice input requires Chrome or Edge.'); return; }
    srRef.current = new SR();
    srRef.current.lang = 'hi-IN';
    srRef.current.interimResults = false;
    srRef.current.onresult = e => { setInput(e.results[0][0].transcript); setListening(false); };
    srRef.current.onerror = () => setListening(false);
    srRef.current.onend   = () => setListening(false);
    srRef.current.start();
    setListening(true);
  };
  const stopVoice = () => { srRef.current?.stop(); setListening(false); };

  /* ── colours ── */
  const G = 'var(--gold)';
  const BG_CHAT = '#0D0D0D';
  const BG_HEADER = 'linear-gradient(135deg, #9A7A32 0%, #8C6239 100%)';

  return (
    <>
      {/* FAB */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.94 }}
            onClick={() => setIsOpen(true)}
            style={{
              position: 'fixed', bottom: 28, right: 28, zIndex: 9990,
              width: 60, height: 60, borderRadius: '50%', border: 'none',
              background: 'linear-gradient(135deg, #C9A84C 0%, #9A7A32 100%)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 32px rgba(201,168,76,0.45)',
            }}
          >
            <Scale size={26} color="#0B0B0B" />
            {unread > 0 && (
              <div style={{
                position: 'absolute', top: -4, right: -4,
                width: 20, height: 20, borderRadius: '50%',
                background: '#C0392B', color: 'white',
                fontSize: 11, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>{unread}</div>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 60, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            style={{
              position: 'fixed', bottom: 28, right: 28, zIndex: 9990,
              width: 380, height: 590,
              background: BG_CHAT,
              border: '1px solid rgba(201,168,76,0.28)',
              borderRadius: 20, overflow: 'hidden',
              display: 'flex', flexDirection: 'column',
              boxShadow: '0 24px 80px rgba(0,0,0,0.7)',
            }}
          >
            {/* Header */}
            <div style={{ padding: '13px 15px', background: BG_HEADER, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Scale size={18} color="white" />
                </div>
                <div>
                  <div style={{ color: 'white', fontWeight: 700, fontSize: 14, fontFamily: "'Cormorant Garamond', serif" }}>Nyaya AI</div>
                  <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10, letterSpacing: '0.04em' }}>● Legal Assistant · Hindi &amp; English</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 5 }}>
                <button onClick={clearChat} title="Clear" style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 7, width: 28, height: 28, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                  <Trash2 size={12} />
                </button>
                <button onClick={() => setIsOpen(false)} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 7, width: 28, height: 28, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                  <ChevronDown size={15} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px 11px', display: 'flex', flexDirection: 'column', gap: 9 }}>
              {messages.map((msg, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }}
                  style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                  {/* Avatar */}
                  <div style={{
                    width: 27, height: 27, borderRadius: '50%', flexShrink: 0,
                    background: msg.role === 'user' ? 'rgba(201,168,76,0.2)' : BG_HEADER,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    {msg.role === 'user' ? <User size={12} color={G} /> : <Bot size={12} color="white" />}
                  </div>
                  {/* Bubble */}
                  <div style={{ maxWidth: '82%' }}>
                    <div style={{
                      padding: '9px 12px', fontSize: 12.5, lineHeight: 1.65,
                      background: msg.role === 'user'
                        ? 'linear-gradient(135deg, #9A7A32 0%, #8C6239 100%)'
                        : 'rgba(255,255,255,0.055)',
                      color: msg.role === 'user' ? '#0B0B0B' : 'rgba(245,240,232,0.88)',
                      borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                      border: msg.role === 'assistant' ? '1px solid rgba(201,168,76,0.18)' : 'none'
                    }}>
                      {fmt(msg.content)}
                    </div>
                    {msg.role === 'assistant' && isSupported && (
                      <button className="floating-speak-button"
                        onClick={() => speakingId === `fc-${i}` ? stop() : speak(msg.content.replace(/\*\*/g, ''), language, `fc-${i}`)}>
                        {speakingId === `fc-${i}` ? <VolumeX size={10} /> : <Volume2 size={10} />}
                        {speakingId === `fc-${i}` ? 'Stop' : 'Listen'}
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}

              {loading && (
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <div style={{ width: 27, height: 27, borderRadius: '50%', background: BG_HEADER, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Bot size={12} color="white" />
                  </div>
                  <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.055)', borderRadius: '14px 14px 14px 4px', border: '1px solid rgba(201,168,76,0.18)', display: 'flex', gap: 5 }}>
                    {[0, 1, 2].map(k => (
                      <motion.div key={k}
                        animate={{ y: [0, -5, 0] }} transition={{ duration: 0.5, delay: k * 0.12, repeat: Infinity }}
                        style={{ width: 6, height: 6, borderRadius: '50%', background: G }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Quick chips */}
            {showQuick && (
              <div style={{ padding: '7px 10px', borderTop: '1px solid rgba(201,168,76,0.12)', background: 'rgba(201,168,76,0.03)', flexShrink: 0 }}>
                <div style={{ fontSize: 9, color: 'rgba(201,168,76,0.5)', marginBottom: 5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Quick Questions</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {QUICK_QS.map((q, i) => (
                    <button key={i} onClick={() => send(q.q)} style={{
                      background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.25)',
                      borderRadius: 20, padding: '4px 9px', cursor: 'pointer', fontSize: 10.5,
                      color: 'rgba(201,168,76,0.85)', fontFamily: 'inherit', transition: 'all 0.2s'
                    }}
                      onMouseEnter={e => { e.target.style.background = 'rgba(201,168,76,0.25)'; e.target.style.color = '#C9A84C'; }}
                      onMouseLeave={e => { e.target.style.background = 'rgba(201,168,76,0.1)'; e.target.style.color = 'rgba(201,168,76,0.85)'; }}
                    >
                      {q.label} / {q.labelHi}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div style={{ padding: '9px 11px', borderTop: '1px solid rgba(201,168,76,0.18)', display: 'flex', gap: 7, alignItems: 'center', background: '#111111', flexShrink: 0 }}>
              <button onClick={listening ? stopVoice : startVoice} style={{
                background: listening ? 'rgba(192,57,43,0.2)' : 'rgba(201,168,76,0.1)',
                border: `1px solid ${listening ? 'rgba(192,57,43,0.5)' : 'rgba(201,168,76,0.3)'}`,
                borderRadius: 9, width: 34, height: 34,
                cursor: 'pointer', color: listening ? '#E74C3C' : G,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                {listening ? <MicOff size={13} /> : <Mic size={13} />}
              </button>
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                placeholder="Ask in Hindi या English..."
                style={{
                  flex: 1, padding: '8px 12px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(201,168,76,0.22)',
                  borderRadius: 9, color: 'rgba(245,240,232,0.9)',
                  fontSize: 12.5, fontFamily: 'inherit', outline: 'none', transition: 'border 0.2s'
                }}
                onFocus={e => e.target.style.borderColor = 'rgba(201,168,76,0.55)'}
                onBlur={e => e.target.style.borderColor = 'rgba(201,168,76,0.22)'}
              />
              <button onClick={() => send()} disabled={!input.trim() || loading} style={{
                background: input.trim() && !loading ? 'linear-gradient(135deg, #C9A84C, #9A7A32)' : 'rgba(201,168,76,0.15)',
                border: 'none', borderRadius: 9, width: 34, height: 34,
                cursor: input.trim() && !loading ? 'pointer' : 'default',
                color: input.trim() && !loading ? '#0B0B0B' : 'rgba(201,168,76,0.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s'
              }}>
                <Send size={13} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
