import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import emailjs from '@emailjs/browser';
import {
  Scale, Shield, FileText, Zap, Globe, ChevronRight,
  Lock, ChevronDown, Send, CheckCircle, AlertCircle, X, Menu
} from 'lucide-react';

// ── Data ─────────────────────────────────────────────
const FEATURES = [
  {
    icon: <FileText size={22} />, title: 'Smart OCR Extraction',
    titleHi: 'स्मार्ट OCR निष्कर्षण',
    desc: 'Extracts text from scanned PDFs, hand-stamped FIRs, and image-based court documents instantly.',
    descHi: 'स्कैन किए गए PDF, FIR, और कोर्ट दस्तावेज़ों से तुरंत टेक्स्ट निकालता है।',
    color: '#C9A84C'
  },
  {
    icon: <Scale size={22} />, title: 'Deep Legal Analysis',
    titleHi: 'गहरा कानूनी विश्लेषण',
    desc: 'Automatically references IPC, CrPC, BNS, Constitution of India and 50+ laws relevant to your document.',
    descHi: 'IPC, CrPC, BNS और संविधान का स्वचालित संदर्भ देता है।',
    color: '#B87333'
  },
  {
    icon: <Shield size={22} />, title: 'Fraud & Risk Detection',
    titleHi: 'धोखाधड़ी पहचान',
    desc: 'Identifies suspicious legal notices, fake court orders, scam contracts and high-risk clauses.',
    descHi: 'नकली नोटिस, फर्जी आदेश और जोखिम भरी शर्तों को पहचानता है।',
    color: '#8C6239'
  },
  {
    icon: <Globe size={22} />, title: 'Hindi + English',
    titleHi: 'हिंदी + अंग्रेज़ी',
    desc: 'Full support for both languages. Chat, analyze, and listen in Hindi or English.',
    descHi: 'दोनों भाषाओं में चैट, विश्लेषण और सुनने की सुविधा।',
    color: '#C9A84C'
  },
  {
    icon: <Zap size={22} />, title: 'Instant Action Plan',
    titleHi: 'तत्काल कार्य योजना',
    desc: 'Get a prioritized step-by-step plan of what to do, what to avoid, and when to act.',
    descHi: 'क्या करें, क्या न करें और कब करें की प्राथमिकता सूची पाएं।',
    color: '#B87333'
  },
  {
    icon: <Lock size={22} />, title: 'Private & Secure',
    titleHi: 'निजी और सुरक्षित',
    desc: 'Your documents are processed in-memory only. Nothing is stored on our servers without consent.',
    descHi: 'आपके दस्तावेज़ सुरक्षित हैं। बिना अनुमति कुछ भी स्टोर नहीं होता।',
    color: '#8C6239'
  },
];

const DOC_TYPES = [
  { emoji: '📋', label: 'FIR', labelHi: 'प्रथम सूचना रिपोर्ट' },
  { emoji: '⚖️', label: 'Legal Notice', labelHi: 'कानूनी नोटिस' },
  { emoji: '🏛️', label: 'Court Summons', labelHi: 'न्यायालय समन' },
  { emoji: '📝', label: 'Contract', labelHi: 'अनुबंध' },
  { emoji: '🔑', label: 'Bail Application', labelHi: 'जमानत आवेदन' },
  { emoji: '🏠', label: 'Eviction Notice', labelHi: 'बेदखली नोटिस' },
  { emoji: '💼', label: 'Employment Agreement', labelHi: 'रोज़गार अनुबंध' },
  { emoji: '🧾', label: 'Consumer Complaint', labelHi: 'उपभोक्ता शिकायत' },
];

const HOW_STEPS = [
  { n: '01', icon: '📤', title: 'Upload Document', titleHi: 'दस्तावेज़ अपलोड करें', desc: 'Upload any PDF, JPG, or PNG — FIR, notice, contract, or court order.', descHi: 'कोई भी PDF, JPG या PNG अपलोड करें।' },
  { n: '02', icon: '🔍', title: 'OCR Extraction', titleHi: 'OCR निष्कर्षण', desc: 'Our engine extracts readable text even from scanned or stamped documents.', descHi: 'स्कैन या स्टैंप किए दस्तावेज़ों से भी टेक्स्ट निकाला जाता है।' },
  { n: '03', icon: '🤖', title: 'AI Understanding', titleHi: 'AI समझ', desc: 'Groq-powered AI reads and comprehends the full legal content.', descHi: 'AI पूरे दस्तावेज़ को समझता है।' },
  { n: '04', icon: '⚖️', title: 'Legal Analysis', titleHi: 'कानूनी विश्लेषण', desc: 'Relevant IPC, CrPC, and Constitution sections are automatically referenced.', descHi: 'IPC, CrPC और संविधान की धाराएं स्वचालित रूप से मिलाई जाती हैं।' },
  { n: '05', icon: '🛡️', title: 'Risk Detection', titleHi: 'जोखिम पहचान', desc: 'Fraud warnings, risk score, and dangerous clauses are highlighted.', descHi: 'धोखाधड़ी चेतावनी और जोखिम स्कोर दिखाया जाता है।' },
  { n: '06', icon: '📌', title: 'Actionable Summary', titleHi: 'कार्य योजना', desc: 'You receive a clear action plan in simple Hindi or English.', descHi: 'सरल हिंदी या अंग्रेज़ी में स्पष्ट कार्य योजना मिलती है।' },
];

const LEGAL_COVERAGE = [
  { code: 'IPC/BNS', label: 'Indian Penal Code', labelHi: 'भारतीय दंड संहिता', detail: '511 sections', color: '#C9A84C' },
  { code: 'CrPC/BNSS', label: 'Criminal Procedure', labelHi: 'दंड प्रक्रिया', detail: '484 sections', color: '#B87333' },
  { code: 'Art. 12–35', label: 'Fundamental Rights', labelHi: 'मूल अधिकार', detail: 'Constitution', color: '#8C6239' },
  { code: 'RTI', label: 'Right to Information', labelHi: 'सूचना का अधिकार', detail: 'RTI Act 2005', color: '#C9A84C' },
  { code: 'CP Act', label: 'Consumer Protection', labelHi: 'उपभोक्ता संरक्षण', detail: '2019 Act', color: '#B87333' },
  { code: 'IT Act', label: 'Cyber Laws', labelHi: 'साइबर कानून', detail: 'IT Act 2000', color: '#8C6239' },
];

const FAQS = [
  { q: 'Is this free to use?', qHi: 'क्या यह मुफ़्त है?', a: 'Yes, completely free. No signup required for basic analysis.', aHi: 'हाँ, बिल्कुल मुफ़्त। बेसिक विश्लेषण के लिए कोई साइनअप नहीं चाहिए।' },
  { q: 'Are my documents stored?', qHi: 'क्या मेरे दस्तावेज़ स्टोर होते हैं?', a: 'No. Documents are processed in-memory only and never stored on our servers.', aHi: 'नहीं। दस्तावेज़ सिर्फ़ मेमोरी में प्रोसेस होते हैं, सर्वर पर स्टोर नहीं।' },
  { q: 'Can it replace a lawyer?', qHi: 'क्या यह वकील की जगह ले सकता है?', a: 'No. Nyaya provides legal information to help you understand documents. For serious cases, always consult a qualified advocate.', aHi: 'नहीं। Nyaya कानूनी जानकारी देता है। गंभीर मामलों में हमेशा वकील से मिलें।' },
  { q: 'Which languages are supported?', qHi: 'कौन सी भाषाएं समर्थित हैं?', a: 'Hindi and English, including Hinglish. Voice input and output also support both languages.', aHi: 'हिंदी और अंग्रेज़ी, हिंग्लिश समेत। आवाज़ में भी दोनों भाषाएं।' },
];

// ── Component ─────────────────────────────────────────
export default function LandingPage({ onStart, language, setLanguage }) {
  const [openFaq, setOpenFaq] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [feedbackState, setFeedbackState] = useState('idle'); // idle|sending|success|error
  const [feedback, setFeedback] = useState({ name: '', email: '', message: '' });
  const [authModal, setAuthModal] = useState(null); // null | 'login' | 'signup'
  const formRef = useRef(null);

  const hi = language === 'hi';

  const sendFeedback = async (e) => {
    e.preventDefault();
    if (!feedback.name || !feedback.email || !feedback.message) return;
    setFeedbackState('sending');
    try {
      await emailjs.send(
        process.env.REACT_APP_EMAILJS_SERVICE_ID,
        process.env.REACT_APP_EMAILJS_TEMPLATE_ID,
        { from_name: feedback.name, reply_to: feedback.email, message: feedback.message },
        process.env.REACT_APP_EMAILJS_PUBLIC_KEY
      );
      setFeedbackState('success');
      setFeedback({ name: '', email: '', message: '' });
    } catch {
      setFeedbackState('error');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-0)', position: 'relative', overflowX: 'hidden' }}>
      {/* Ambient Orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />
      <div className="noise-overlay" />

      {/* ── NAVBAR ──────────────────────────── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
        padding: '0 40px', height: 68,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'rgba(11,11,11,0.88)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)'
      }}>
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40, height: 40, background: 'var(--gradient-gold)',
            borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Scale size={20} color="#0B0B0B" />
          </div>
          <span style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 700, color: 'var(--ivory)' }}>
            Nyaya<span className="gradient-text">AI</span>
          </span>
        </motion.div>

        {/* Desktop Nav */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
          style={{ display: 'flex', alignItems: 'center', gap: 10 }}
          className="desktop-nav">
          <button
            onClick={() => setLanguage(hi ? 'en' : 'hi')}
            className="btn-ghost btn-sm"
            style={{ fontSize: 13 }}
          >
            {hi ? '🇬🇧 English' : '🇮🇳 हिंदी'}
          </button>
          <button onClick={() => setAuthModal('login')} className="btn-ghost btn-sm" style={{ fontSize: 13 }}>
            {hi ? 'लॉगिन' : 'Login'}
          </button>
          <button className="btn-primary" onClick={onStart} style={{ padding: '10px 22px', fontSize: 14 }}>
            {hi ? 'विश्लेषण शुरू करें' : 'Analyze Document'}
          </button>
        </motion.div>

        {/* Mobile hamburger */}
        <button onClick={() => setMenuOpen(!menuOpen)} style={{
          display: 'none', background: 'var(--bg-2)', border: '1px solid var(--border)',
          borderRadius: 8, padding: 8, cursor: 'pointer', color: 'var(--ivory)'
        }} className="mobile-menu-btn">
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>

      {/* ── HERO ────────────────────────────── */}
      <section style={{
        padding: '160px 40px 80px',
        maxWidth: 1200, margin: '0 auto',
        position: 'relative', zIndex: 1
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
          {/* Left */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="section-tag" style={{ marginBottom: 24 }}>
              <span>⚡</span>
              <span>{hi ? 'भारत का #1 AI कानूनी सहायक' : 'AI-Powered Legal Assistant for India'}</span>
            </div>

            <h1 style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(38px, 5vw, 68px)',
              fontWeight: 600, lineHeight: 1.06,
              color: 'var(--ivory)', marginBottom: 24
            }}>
              {hi ? (<>कानूनी दस्तावेज़ समझें<br /><span className="gradient-text">सेकंड में</span></>) : (<>Understand Legal<br />Documents in<br /><span className="gradient-text">Seconds</span></>)}
            </h1>

            <p style={{
              fontSize: 16, color: 'var(--beige)', lineHeight: 1.75,
              marginBottom: 36, maxWidth: 480
            }}>
              {hi
                ? 'FIR, नोटिस, समन, अनुबंध और हर कानूनी दस्तावेज़ को तुरंत IPC, CrPC और संविधान के संदर्भ के साथ विश्लेषण करें।'
                : 'Upload FIRs, Contracts, Legal Notices, Court Summons, and any legal document for instant AI-powered analysis with IPC, CrPC & Constitution references.'}
            </p>

            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 40 }}>
              <motion.button className="btn-primary" onClick={onStart}
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                style={{ fontSize: 15, padding: '14px 32px', borderRadius: 12 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {hi ? 'दस्तावेज़ विश्लेषण करें' : 'Analyze Document'}
                  <ChevronRight size={16} />
                </span>
              </motion.button>
              <motion.button className="btn-secondary" onClick={onStart}
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                style={{ fontSize: 15, padding: '14px 28px', borderRadius: 12 }}>
                {hi ? 'डेमो देखें' : 'Watch Demo'}
              </motion.button>
            </div>

            {/* Trust Strip */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
              {[
                { icon: '🔒', text: hi ? 'दस्तावेज़ सुरक्षित' : 'Documents Private' },
                { icon: '⚡', text: hi ? 'कोई साइनअप नहीं' : 'No Signup Needed' },
                { icon: '🇮🇳', text: hi ? 'भारतीय कानून' : 'Indian Laws' },
              ].map((t, i) => (
                <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--beige-dim)' }}>
                  <span>{t.icon}</span>{t.text}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Right — 3D Legal Scene */}
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 }}
            style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <LegalHeroScene hi={hi} />
          </motion.div>
        </div>
      </section>

      {/* ── DOCUMENT TYPES ──────────────────── */}
      <section style={{ padding: '40px 40px 80px', maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 40 }}>
          <div className="section-tag" style={{ margin: '0 auto 16px' }}>
            {hi ? 'समर्थित दस्तावेज़' : 'Supported Documents'}
          </div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(24px,3.5vw,40px)', fontWeight: 600, color: 'var(--ivory)' }}>
            {hi ? 'हम कौन से दस्तावेज़ विश्लेषण करते हैं' : 'What Documents We Analyze'}
          </h2>
        </motion.div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
          {DOC_TYPES.map((d, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }} transition={{ delay: i * 0.06 }}
              whileHover={{ scale: 1.06, borderColor: 'var(--border-hi)' }}
              onClick={onStart}
              className="glass-card"
              style={{ padding: '14px 22px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 20 }}>{d.emoji}</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ivory)' }}>{d.label}</div>
                <div style={{ fontSize: 11, color: 'var(--gold)', fontFamily: 'var(--font-hindi)' }}>{d.labelHi}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ────────────────────── */}
      <section style={{ padding: '60px 40px', maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 56 }}>
          <div className="section-tag" style={{ margin: '0 auto 16px' }}>
            {hi ? 'यह कैसे काम करता है' : 'How It Works'}
          </div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(26px,3.5vw,42px)', fontWeight: 600, color: 'var(--ivory)' }}>
            {hi ? 'छह आसान चरण' : 'Six Simple Steps'}
          </h2>
        </motion.div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {HOW_STEPS.map((s, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              className="glass-card"
              style={{ padding: '28px 24px', background: 'var(--gradient-card)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                <div style={{
                  width: 42, height: 42, borderRadius: 12,
                  background: 'var(--gold-dim)', border: '1px solid var(--border-hi)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0
                }}>{s.icon}</div>
                <span style={{
                  fontFamily: 'var(--font-serif)', fontSize: 28, fontWeight: 600,
                  color: 'var(--border-hi)', lineHeight: 1
                }}>{s.n}</span>
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--ivory)', marginBottom: 8 }}>
                {hi ? s.titleHi : s.title}
              </h3>
              <p style={{ fontSize: 13, color: 'var(--beige-dim)', lineHeight: 1.65 }}>
                {hi ? s.descHi : s.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────── */}
      <section style={{ padding: '60px 40px', maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 56 }}>
          <div className="section-tag" style={{ margin: '0 auto 16px' }}>
            {hi ? 'विशेषताएं' : 'Features'}
          </div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(26px,3.5vw,42px)', fontWeight: 600, color: 'var(--ivory)' }}>
            {hi ? 'सब कुछ जो आपको चाहिए' : 'Everything You Need'}
          </h2>
        </motion.div>
        <div className="grid-3">
          {FEATURES.map((f, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              className="glass-card" style={{ padding: 32, background: 'var(--gradient-card)' }}>
              <div style={{
                width: 50, height: 50, borderRadius: 14,
                background: `${f.color}18`, border: `1px solid ${f.color}38`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: f.color, marginBottom: 20
              }}>{f.icon}</div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 17, fontWeight: 700, color: 'var(--ivory)', marginBottom: 10 }}>
                {hi ? f.titleHi : f.title}
              </h3>
              <p style={{ fontSize: 13, color: 'var(--beige-dim)', lineHeight: 1.7 }}>
                {hi ? f.descHi : f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── LEGAL COVERAGE ───────────────────── */}
      <section style={{ padding: '60px 40px', maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 48 }}>
          <div className="section-tag" style={{ margin: '0 auto 16px' }}>
            {hi ? 'कानूनी कवरेज' : 'Legal Coverage'}
          </div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(26px,3.5vw,42px)', fontWeight: 600, color: 'var(--ivory)' }}>
            {hi ? 'भारत के प्रमुख कानून' : 'Core Indian Laws Covered'}
          </h2>
        </motion.div>
        <div className="grid-3">
          {LEGAL_COVERAGE.map((lc, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }} transition={{ delay: i * 0.07 }}
              className="glass-card"
              style={{ padding: '24px 26px', display: 'flex', alignItems: 'center', gap: 18, background: 'var(--gradient-card)' }}>
              <div style={{
                width: 54, height: 54, borderRadius: 14, flexShrink: 0,
                background: `${lc.color}15`, border: `1px solid ${lc.color}35`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 12,
                color: lc.color, textAlign: 'center', lineHeight: 1.2, padding: 4
              }}>{lc.code}</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ivory)', marginBottom: 2 }}>
                  {hi ? lc.labelHi : lc.label}
                </div>
                <div style={{ fontSize: 12, color: 'var(--gold)' }}>{lc.detail}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── PRIVACY / SECURITY ───────────────── */}
      <section style={{ padding: '60px 40px', maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="glass-card" style={{ padding: '48px 56px', background: 'var(--gradient-card)', borderColor: 'var(--border-hi)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center' }}>
              <div>
                <div className="section-tag" style={{ marginBottom: 20 }}>
                  <Lock size={11} /> {hi ? 'गोपनीयता' : 'Privacy & Security'}
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(22px,3vw,36px)', fontWeight: 600, marginBottom: 16, color: 'var(--ivory)' }}>
                  {hi ? 'आपका दस्तावेज़ सुरक्षित है' : 'Your Documents Stay Private'}
                </h2>
                <p style={{ fontSize: 15, color: 'var(--beige)', lineHeight: 1.75, marginBottom: 28 }}>
                  {hi
                    ? 'Nyaya पर अपलोड किए गए दस्तावेज़ सिर्फ़ विश्लेषण के लिए प्रोसेस होते हैं। हम कोई डेटा स्थायी रूप से स्टोर नहीं करते।'
                    : 'Documents uploaded to Nyaya are processed in-memory only for analysis. We do not permanently store, share, or sell your documents or data.'}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    hi ? 'मेमोरी में प्रोसेसिंग, स्थायी स्टोर नहीं' : 'In-memory processing only — nothing persisted',
                    hi ? 'तीसरे पक्ष के साथ कोई डेटा साझा नहीं' : 'No data sold or shared with third parties',
                    hi ? 'सभी API कनेक्शन एन्क्रिप्टेड' : 'All API connections are encrypted (HTTPS)',
                    hi ? 'सर्वर-साइड दस्तावेज़ लॉगिंग नहीं' : 'No server-side document logging',
                  ].map((pt, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      <CheckCircle size={15} color="var(--gold)" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span style={{ fontSize: 14, color: 'var(--beige-dim)' }}>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <SecurityBadgeStack />
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── FAQ ──────────────────────────────── */}
      <section style={{ padding: '60px 40px', maxWidth: 760, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 48 }}>
          <div className="section-tag" style={{ margin: '0 auto 16px' }}>FAQ</div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(26px,3.5vw,40px)', fontWeight: 600, color: 'var(--ivory)' }}>
            {hi ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently Asked Questions'}
          </h2>
        </motion.div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {FAQS.map((faq, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.06 }}
              className="glass-card" style={{ overflow: 'hidden' }}>
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{
                  width: '100%', padding: '18px 22px', background: 'none', border: 'none',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  gap: 16, textAlign: 'left', fontFamily: 'var(--font-sans)'
                }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--ivory)', lineHeight: 1.4 }}>
                  {hi ? faq.qHi : faq.q}
                </span>
                <motion.div animate={{ rotate: openFaq === i ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ flexShrink: 0 }}>
                  <ChevronDown size={16} color="var(--gold)" />
                </motion.div>
              </button>
              <AnimatePresence>
                {openFaq === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                    <div style={{ padding: '0 22px 18px', fontSize: 14, color: 'var(--beige)', lineHeight: 1.75, borderTop: '1px solid var(--border)' }}>
                      <div style={{ paddingTop: 14 }}>{hi ? faq.aHi : faq.a}</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FEEDBACK / EMAILJS ───────────────── */}
      <section style={{ padding: '60px 40px', maxWidth: 700, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="glass-card" style={{ padding: 40, background: 'var(--gradient-card)' }}>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div className="section-tag" style={{ margin: '0 auto 16px' }}>
                {hi ? 'फ़ीडबैक' : 'Feedback'}
              </div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(22px,3vw,34px)', fontWeight: 600, color: 'var(--ivory)', marginBottom: 10 }}>
                {hi ? 'अपना अनुभव साझा करें' : 'Share Your Experience'}
              </h2>
              <p style={{ fontSize: 14, color: 'var(--beige-dim)' }}>
                {hi ? 'हमें बेहतर बनाने में मदद करें।' : 'Help us improve Nyaya for every Indian citizen.'}
              </p>
            </div>

            <AnimatePresence mode="wait">
              {feedbackState === 'success' ? (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  style={{ textAlign: 'center', padding: '32px 20px' }}>
                  <CheckCircle size={44} color="var(--gold)" style={{ margin: '0 auto 16px' }} />
                  <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--ivory)', marginBottom: 8 }}>
                    {hi ? 'धन्यवाद! आपका फ़ीडबैक मिल गया।' : 'Thank you! Feedback received.'}
                  </p>
                  <button onClick={() => setFeedbackState('idle')} className="btn-ghost" style={{ marginTop: 12 }}>
                    {hi ? 'और फ़ीडबैक दें' : 'Send more feedback'}
                  </button>
                </motion.div>
              ) : (
                <motion.form key="form" ref={formRef} onSubmit={sendFeedback}
                  style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div className="grid-2" style={{ gap: 14 }}>
                    <input className="ny-input" placeholder={hi ? 'आपका नाम' : 'Your name'} required
                      value={feedback.name} onChange={e => setFeedback(p => ({ ...p, name: e.target.value }))} />
                    <input className="ny-input" type="email" placeholder={hi ? 'ईमेल पता' : 'Email address'} required
                      value={feedback.email} onChange={e => setFeedback(p => ({ ...p, email: e.target.value }))} />
                  </div>
                  <textarea className="ny-input" rows={4}
                    placeholder={hi ? 'अपना संदेश यहाँ लिखें...' : 'Your message here...'}
                    required value={feedback.message}
                    onChange={e => setFeedback(p => ({ ...p, message: e.target.value }))}
                    style={{ resize: 'vertical' }} />
                  {feedbackState === 'error' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#E74C3C', fontSize: 13 }}>
                      <AlertCircle size={14} />
                      {hi ? 'भेजने में त्रुटि। कृपया पुनः प्रयास करें।' : 'Error sending. Please try again.'}
                    </div>
                  )}
                  <button type="submit" className="btn-primary" disabled={feedbackState === 'sending'}
                    style={{ alignSelf: 'flex-end', gap: 8 }}>
                    <Send size={14} />
                    {feedbackState === 'sending' ? (hi ? 'भेजा जा रहा है...' : 'Sending...') : (hi ? 'भेजें' : 'Send Feedback')}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </section>

      {/* ── CTA ──────────────────────────────── */}
      <section style={{ padding: '60px 40px 80px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="section-tag" style={{ margin: '0 auto 20px' }}>
            {hi ? 'अभी शुरू करें' : 'Get Started'}
          </div>
          <h2 style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(30px, 5vw, 56px)',
            fontWeight: 600, marginBottom: 16, color: 'var(--ivory)'
          }}>
            {hi ? (<>अपने अधिकार जानें<br /><span className="gradient-text">आज ही</span></>) : (<>Know Your Rights<br /><span className="gradient-text">Starting Today</span></>)}
          </h2>
          <p style={{ color: 'var(--beige-dim)', fontSize: 16, marginBottom: 36, maxWidth: 500, margin: '0 auto 36px' }}>
            {hi ? 'मुफ़्त। कोई साइनअप नहीं। बस अपलोड करें और समझें।' : 'Free to use. No signup required. Just upload and understand.'}
          </p>
          <motion.button className="btn-primary" onClick={onStart}
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            style={{ fontSize: 16, padding: '16px 44px', borderRadius: 12, display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <Scale size={18} /> {hi ? 'अभी विश्लेषण करें' : 'Analyze Document Now'}
          </motion.button>
        </motion.div>
      </section>

      {/* ── FOOTER ───────────────────────────── */}
      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: '40px',
        position: 'relative', zIndex: 1
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 40, marginBottom: 32 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <div style={{ width: 32, height: 32, background: 'var(--gradient-gold)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Scale size={16} color="#0B0B0B" />
                </div>
                <span style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 700, color: 'var(--ivory)' }}>
                  Nyaya<span className="gradient-text">AI</span>
                </span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--beige-dim)', lineHeight: 1.8, maxWidth: 340 }}>
                India's AI-powered legal intelligence platform. Making the law accessible to every citizen — in Hindi and English.
              </p>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 14 }}>Platform</div>
              {['Analyze Document', 'Chat with AI', 'Privacy Policy', 'Terms of Use'].map(l => (
                <div key={l} style={{ fontSize: 13, color: 'var(--beige-dim)', marginBottom: 8, cursor: 'pointer' }}
                  onClick={() => l === 'Analyze Document' && onStart()}>{l}</div>
              ))}
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 14 }}>Legal Help</div>
              {[{ l: 'NALSA: 15100', h: true }, { l: 'Delhi Legal Aid: 1516' }, { l: 'nalsa.gov.in' }, { l: 'Feedback' }].map((item, i) => (
                <div key={i} style={{ fontSize: 13, color: item.h ? 'var(--gold)' : 'var(--beige-dim)', marginBottom: 8 }}>{item.l}</div>
              ))}
            </div>
          </div>
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 24 }}>
            <p style={{ fontSize: 12, color: 'var(--beige-dim)', lineHeight: 1.7, textAlign: 'center' }}>
              ⚖️ <strong style={{ color: 'var(--gold)' }}>Legal Disclaimer:</strong> Nyaya AI provides legal information and AI-powered document analysis for educational purposes. It is <strong>not a substitute for professional legal advice</strong>. For serious legal matters, please consult a qualified Advocate. Free legal aid: NALSA Helpline <strong>15100</strong>.
            </p>
            <p style={{ fontSize: 12, color: 'var(--beige-dim)', textAlign: 'center', marginTop: 8 }}>
              Made with ❤️ for India | IPC • CrPC • BNS • Constitution of India © 2025 Nyaya AI
            </p>
          </div>
        </div>
      </footer>

      {/* ── AUTH MODAL ───────────────────────── */}
      <AuthModal modal={authModal} setModal={setAuthModal} hi={hi} />
    </div>
  );
}

// ── Sub-components ────────────────────────────────────

function LegalHeroScene({ hi }) {
  return (
    <div style={{ position: 'relative', width: 360, height: 380 }}>
      {/* Glow backdrop */}
      <div style={{
        position: 'absolute', inset: '20%',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(201,168,76,0.15) 0%, transparent 70%)',
        filter: 'blur(40px)'
      }} />

      {/* Constitution book */}
      <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)' }}>
        <div style={{
          width: 120, height: 155,
          background: 'linear-gradient(160deg, #2C1810 0%, #1A0F08 100%)',
          borderRadius: '4px 12px 12px 4px',
          border: '1px solid rgba(201,168,76,0.4)',
          boxShadow: '4px 6px 20px rgba(0,0,0,0.6), inset -2px 0 6px rgba(201,168,76,0.1)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8,
          padding: '14px 10px'
        }}>
          <div style={{ width: 30, height: 30, borderRadius: '50%', border: '2px solid var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: 14 }}>🦚</span>
          </div>
          <div style={{ fontSize: 8, fontWeight: 700, color: 'var(--gold)', textAlign: 'center', letterSpacing: '0.08em', lineHeight: 1.4 }}>
            CONSTITUTION<br />OF INDIA
          </div>
          <div style={{ fontSize: 7, color: 'rgba(201,168,76,0.5)', textAlign: 'center', fontFamily: 'var(--font-hindi)' }}>भारत का संविधान</div>
          {[...Array(4)].map((_, i) => (
            <div key={i} style={{ width: '70%', height: 1, background: 'rgba(201,168,76,0.2)', borderRadius: 1 }} />
          ))}
        </div>
      </motion.div>

      {/* Gavel */}
      <motion.div animate={{ rotate: [0, -8, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        style={{ position: 'absolute', top: 60, right: 20 }}>
        <div style={{
          width: 72, height: 72, borderRadius: 16,
          background: 'linear-gradient(135deg, rgba(140,98,57,0.3) 0%, rgba(201,168,76,0.15) 100%)',
          border: '1px solid rgba(201,168,76,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 32, boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
        }}>⚖️</div>
      </motion.div>

      {/* Justice Scale */}
      <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        style={{ position: 'absolute', bottom: 40, left: 20 }}>
        <div style={{
          width: 80, height: 80, borderRadius: 16,
          background: 'linear-gradient(135deg, rgba(201,168,76,0.2) 0%, rgba(140,98,57,0.15) 100%)',
          border: '1px solid rgba(201,168,76,0.35)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 36, boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
        }}>🏛️</div>
      </motion.div>

      {/* Document stack */}
      <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
        style={{ position: 'absolute', bottom: 30, right: 30 }}>
        <div style={{ position: 'relative', width: 64 }}>
          {[2, 1, 0].map(z => (
            <div key={z} style={{
              position: z === 0 ? 'relative' : 'absolute',
              top: z === 0 ? 0 : `${z * 4}px`,
              left: z === 0 ? 0 : `${z * 2}px`,
              width: 60, height: 76, zIndex: 3 - z,
              background: z === 0 ? 'rgba(245,240,232,0.08)' : `rgba(201,168,76,${0.04 + z * 0.02})`,
              border: `1px solid rgba(201,168,76,${z === 0 ? 0.35 : 0.15})`,
              borderRadius: 6,
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              display: 'flex', flexDirection: 'column', gap: 5, padding: '10px 8px', justifyContent: 'center'
            }}>
              {z === 0 && [...Array(4)].map((_, j) => (
                <div key={j} style={{ height: 2, borderRadius: 1, background: 'rgba(201,168,76,0.3)', width: j === 0 ? '70%' : '90%' }} />
              ))}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Floating legal badge */}
      <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ position: 'absolute', top: 185, left: '50%', transform: 'translateX(-50%)' }}>
        <div style={{
          padding: '7px 16px', background: 'var(--gold-dim)',
          border: '1px solid var(--border-hi)', borderRadius: 100,
          fontSize: 11, fontWeight: 700, color: 'var(--gold)',
          letterSpacing: '0.08em', whiteSpace: 'nowrap',
          boxShadow: '0 4px 16px rgba(201,168,76,0.2)'
        }}>
          {hi ? 'AI द्वारा विश्लेषण' : 'AI-Powered Analysis'}
        </div>
      </motion.div>
    </div>
  );
}

function SecurityBadgeStack() {
  const badges = [
    { icon: '🔒', label: 'Encrypted', sub: 'HTTPS/TLS' },
    { icon: '🛡️', label: 'Private', sub: 'No data stored' },
    { icon: '🔐', label: 'Secure', sub: 'In-memory only' },
    { icon: '✅', label: 'Trusted', sub: 'Open Source' },
  ];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, width: '100%', maxWidth: 280 }}>
      {badges.map((b, i) => (
        <motion.div key={i}
          initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ delay: i * 0.08 }}
          style={{
            padding: '18px 14px', textAlign: 'center',
            border: '1px solid var(--border)',
            borderRadius: 14, background: 'rgba(201,168,76,0.04)'
          }}>
          <div style={{ fontSize: 24, marginBottom: 8 }}>{b.icon}</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ivory)', marginBottom: 3 }}>{b.label}</div>
          <div style={{ fontSize: 11, color: 'var(--gold)' }}>{b.sub}</div>
        </motion.div>
      ))}
    </div>
  );
}

function AuthModal({ modal, setModal, hi }) {
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading'); setError('');
    try {
      const { supabase, isSupabaseEnabled } = await import('../lib/supabase');
      if (!isSupabaseEnabled || !supabase) throw new Error('Auth not configured');
      if (modal === 'signup') {
        const { error: err } = await supabase.auth.signUp({ email: form.email, password: form.password });
        if (err) throw err;
        setStatus('success');
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password });
        if (err) throw err;
        setModal(null);
      }
    } catch (err) {
      setError(err.message || 'Something went wrong');
      setStatus('idle');
    }
  };

  if (!modal) return null;

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
      <motion.div className="modal-box" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <div className="section-tag" style={{ marginBottom: 8 }}>
              {modal === 'login' ? (hi ? 'लॉगिन' : 'Login') : (hi ? 'साइनअप' : 'Sign Up')}
            </div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600, color: 'var(--ivory)' }}>
              {modal === 'login' ? (hi ? 'वापस आएं' : 'Welcome Back') : (hi ? 'खाता बनाएं' : 'Create Account')}
            </h2>
            <p style={{ fontSize: 12, color: 'var(--beige-dim)', marginTop: 4 }}>
              {hi ? 'विश्लेषण के लिए लॉगिन ज़रूरी नहीं' : 'Login not required for document analysis'}
            </p>
          </div>
          <button onClick={() => setModal(null)} className="btn-ghost" style={{ padding: 8 }}><X size={16} /></button>
        </div>

        {status === 'success' ? (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <CheckCircle size={40} color="var(--gold)" style={{ margin: '0 auto 14px' }} />
            <p style={{ fontWeight: 600, color: 'var(--ivory)', marginBottom: 6 }}>
              {hi ? 'ईमेल जाँचें!' : 'Check your email!'}
            </p>
            <p style={{ fontSize: 13, color: 'var(--beige-dim)' }}>
              {hi ? 'पुष्टि लिंक भेजा गया है।' : 'Confirmation link has been sent.'}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {modal === 'signup' && (
              <input className="ny-input" placeholder={hi ? 'पूरा नाम' : 'Full Name'}
                value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
            )}
            <input className="ny-input" type="email" placeholder={hi ? 'ईमेल पता' : 'Email address'}
              value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
            <input className="ny-input" type="password" placeholder={hi ? 'पासवर्ड' : 'Password'}
              value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#E74C3C', fontSize: 12 }}>
                <AlertCircle size={13} />{error}
              </div>
            )}
            <button type="submit" className="btn-primary" disabled={status === 'loading'}
              style={{ width: '100%', padding: '13px', marginTop: 4 }}>
              {status === 'loading' ? '...' : modal === 'login' ? (hi ? 'लॉगिन करें' : 'Login') : (hi ? 'खाता बनाएं' : 'Create Account')}
            </button>
            <button type="button"
              onClick={() => setModal(modal === 'login' ? 'signup' : 'login')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: 'var(--gold)', textAlign: 'center' }}>
              {modal === 'login' ? (hi ? 'नया खाता बनाएं →' : 'Create new account →') : (hi ? 'पहले से खाता है? लॉगिन करें →' : 'Already have an account? Login →')}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
