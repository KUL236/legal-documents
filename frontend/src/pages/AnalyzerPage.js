import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import axios from 'axios';
import {
  ArrowLeft, Upload, FileText, AlertTriangle, CheckCircle,
  Scale, MessageCircle, Volume2, VolumeX,
  Shield, Zap, BarChart2, X, RefreshCw, Copy, ScanLine
} from 'lucide-react';
import RiskMeter from '../components/RiskMeter';
import LawReferencePanel from '../components/LawReferencePanel';
import ChatPanel from '../components/ChatPanel';
import TimelineSteps from '../components/TimelineSteps';
import AnalysisSkeleton from '../components/AnalysisSkeleton';
import useSpeech from '../hooks/useSpeech';
import { API_BASE } from '../config';

export default function AnalyzerPage({ onBack, language, setLanguage, onDocumentAnalyzed }) {
  const [uploadState, setUploadState] = useState('idle');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [extractionMeta, setExtractionMeta] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [fileName, setFileName] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [viewMode, setViewMode] = useState('analysis');
  const [progress, setProgress] = useState(0);
  const [directText, setDirectText] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);
  const { speak, stop, speakingId } = useSpeech();
  const hi = language === 'hi';

  const onDrop = async (accepted) => {
    if (accepted.length === 0) return;
    await analyzeFile(accepted[0]);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
      'image/bmp': ['.bmp'],
      'image/tiff': ['.tif', '.tiff']
    },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
    onDropRejected: (r) => {
      const code = r[0]?.errors?.[0]?.code;
      toast.error(code === 'file-too-large' ? 'File too large. Max 20 MB.' : 'Use PDF, JPG, PNG, WEBP, or TIFF.');
    }
  });

  const analyzeFile = async (file) => {
    setFileName(file.name); setUploadState('uploading');
    setProgress(15); setAnalysisResult(null); setExtractionMeta(null);
    try {
      const form = new FormData();
      form.append('document', file);
      form.append('language', language);
      const res = await axios.post(`${API_BASE}/analyze`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 180000,
        onUploadProgress: evt => {
          if (!evt.total) return;
          const pct = Math.round((evt.loaded / evt.total) * 100);
          setProgress(15 + Math.round(pct * 0.25));
          if (pct === 100) setUploadState('analyzing');
        }
      });
      setProgress(100);
      setExtractedText(res.data.extraction.text);
      setExtractionMeta(res.data.extraction);
      setAnalysisResult(res.data.analysis);
      setUploadState('done');
      setShowChat(true);
      if (onDocumentAnalyzed) onDocumentAnalyzed(res.data.extraction.text);
      toast.success(hi ? 'विश्लेषण पूर्ण!' : 'Document analyzed!');
    } catch (err) {
      setUploadState('error');
      toast.error('Analysis failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const analyzeText = async () => {
    if (!directText.trim() || directText.length < 20) {
      toast.error(hi ? 'कम से कम 20 अक्षर डालें' : 'Please enter at least 20 characters');
      return;
    }
    setUploadState('analyzing'); setProgress(50); setFileName('Direct Text Input');
    try {
      const res = await axios.post(`${API_BASE}/analyze/text`, { text: directText, language });
      setProgress(100);
      setExtractedText(directText); setExtractionMeta(res.data.extraction);
      setAnalysisResult(res.data.analysis); setUploadState('done');
      setShowChat(true); setShowTextInput(false);
      if (onDocumentAnalyzed) onDocumentAnalyzed(directText);
      toast.success(hi ? 'विश्लेषण पूर्ण!' : 'Text analyzed!');
    } catch (err) {
      setUploadState('error');
      toast.error('Analysis failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
    toast.success(hi ? 'कॉपी हो गया!' : 'Copied!');
  };

  const reset = () => {
    setUploadState('idle'); setAnalysisResult(null); setExtractionMeta(null);
    setExtractedText(''); setFileName(''); setProgress(0);
    setShowChat(false); setDirectText(''); setShowTextInput(false); stop();
  };

  // ── Colors
  const gold = 'var(--gold)';
  const borderHi = 'var(--border-hi)';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-0)', position: 'relative' }}>
      <div className="orb orb-1" style={{ opacity: 0.1 }} />
      <div className="orb orb-2" style={{ opacity: 0.08 }} />

      {/* ── Header ─────────────────────────── */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        padding: '0 32px', height: 64,
        background: 'rgba(11,11,11,0.9)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={onBack} className="btn-ghost" style={{ padding: '7px 12px', fontSize: 13 }}>
            <ArrowLeft size={13} /> {hi ? 'वापस' : 'Back'}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, background: 'var(--gradient-gold)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Scale size={17} color="#0B0B0B" />
            </div>
            <div>
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 700, color: 'var(--ivory)' }}>
                Nyaya<span className="gradient-text">AI</span>
              </span>
              <div style={{ fontSize: 10, color: 'var(--gold)', marginTop: -2, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                {hi ? 'कानूनी विश्लेषक' : 'Legal Analyzer'}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {uploadState === 'done' && (
            <>
              <button onClick={() => setShowChat(!showChat)} className="btn-ghost"
                style={{ padding: '7px 14px', fontSize: 13, background: showChat ? 'var(--gold-dim)' : undefined, borderColor: showChat ? borderHi : undefined, color: showChat ? gold : undefined }}>
                <MessageCircle size={13} /> {hi ? 'चैट' : 'Chat'}
              </button>
              <button onClick={reset} className="btn-ghost" style={{ padding: '7px 14px', fontSize: 13 }}>
                <RefreshCw size={13} /> {hi ? 'नया' : 'New'}
              </button>
            </>
          )}
          <button onClick={() => setLanguage(hi ? 'en' : 'hi')} className="btn-ghost" style={{ padding: '7px 12px', fontSize: 12 }}>
            {hi ? '🇬🇧 EN' : '🇮🇳 हिंदी'}
          </button>
        </div>
      </header>

      {/* ── Main ───────────────────────────── */}
      <main style={{ padding: '32px', maxWidth: 1400, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <AnimatePresence mode="wait">

          {/* IDLE */}
          {uploadState === 'idle' && (
            <motion.div key="upload" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
              style={{ maxWidth: 680, margin: '36px auto' }}>

              {/* Drop Zone */}
              <div {...getRootProps()} className={`upload-zone ${isDragActive ? 'is-active' : ''}`}>
                <input {...getInputProps()} />
                <motion.div animate={{ y: isDragActive ? -10 : 0 }} style={{ marginBottom: 24 }}>
                  <div style={{
                    width: 76, height: 76,
                    background: isDragActive ? 'var(--gradient-gold)' : 'rgba(201,168,76,0.12)',
                    border: `2px solid ${isDragActive ? 'var(--gold)' : 'rgba(201,168,76,0.3)'}`,
                    borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto',
                    transition: 'all 0.3s',
                    animation: 'float 3s ease-in-out infinite'
                  }}>
                    <Upload size={32} color={isDragActive ? '#0B0B0B' : 'var(--gold)'} />
                  </div>
                </motion.div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 600, marginBottom: 10, color: 'var(--ivory)' }}>
                  {hi ? 'दस्तावेज़ यहाँ छोड़ें' : 'Drop Your Legal Document Here'}
                </h3>
                <p style={{ color: 'var(--beige-dim)', marginBottom: 24, lineHeight: 1.6, fontSize: 14 }}>
                  {hi ? 'PDF, JPG, PNG — FIR, नोटिस, कोर्ट आदेश, अनुबंध' : 'Supports PDF, JPG, PNG — FIR, Legal Notices, Court Orders, Contracts'}
                </p>
                <button className="btn-primary" style={{ pointerEvents: 'none' }}>
                  📂 {hi ? 'फ़ाइल चुनें' : 'Choose File'}
                </button>
              </div>

              {/* Capability Strip */}
              <div className="capability-strip">
                <span><ScanLine size={14} color={gold} /> {hi ? 'स्कैन PDF OCR' : 'Scanned PDF OCR'}</span>
                <span><MessageCircle size={14} color={gold} /> {hi ? 'आवाज़ चैट' : 'Voice + Text Chat'}</span>
                <span><Volume2 size={14} color={gold} /> {hi ? 'हिंदी + English' : 'Hindi + English'}</span>
              </div>

              {/* Divider */}
              <div style={{ textAlign: 'center', margin: '20px 0', color: 'var(--beige-dim)', fontSize: 13 }}>
                — {hi ? 'या' : 'OR'} —
              </div>

              {/* Paste text */}
              <button onClick={() => setShowTextInput(!showTextInput)} className="btn-secondary"
                style={{ width: '100%', padding: 15, fontSize: 14, justifyContent: 'center', gap: 9 }}>
                <FileText size={15} />
                {hi ? 'कानूनी टेक्स्ट पेस्ट करें' : 'Paste Legal Text Directly'}
              </button>

              <AnimatePresence>
                {showTextInput && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }} style={{ marginTop: 14, overflow: 'hidden' }}>
                    <textarea value={directText} onChange={e => setDirectText(e.target.value)} rows={8}
                      placeholder={hi ? 'यहाँ कानूनी टेक्स्ट पेस्ट करें...' : 'Paste your legal document text here...'}
                      className="ny-input" style={{ resize: 'vertical', lineHeight: 1.7, padding: '14px 16px' }} />
                    <button onClick={analyzeText} className="btn-primary" style={{ width: '100%', marginTop: 10, padding: 13 }}>
                      🔍 {hi ? 'टेक्स्ट विश्लेषण करें' : 'Analyze Text'}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Tip */}
              <div className="glass-card" style={{ padding: '16px 20px', marginTop: 20, background: 'rgba(201,168,76,0.04)' }}>
                <p style={{ fontSize: 13, color: 'var(--beige-dim)', textAlign: 'center' }}>
                  💡 {hi ? 'असली FIR, कानूनी नोटिस या कोर्ट दस्तावेज़ अपलोड करके देखें' : 'Try uploading a real FIR copy, legal notice, or any court document'}
                </p>
              </div>
            </motion.div>
          )}

          {/* LOADING */}
          {(uploadState === 'uploading' || uploadState === 'analyzing') && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ maxWidth: 680, margin: '72px auto', textAlign: 'center' }}>
              <div style={{
                width: 96, height: 96, background: 'var(--gold-dim)',
                border: '2px solid var(--border-hi)',
                borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 28px',
                animation: 'pulse-glow 2s infinite'
              }}>
                <Scale size={40} color="var(--gold)" style={{ animation: 'spin-slow 3s linear infinite' }} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 26, fontWeight: 600, marginBottom: 10, color: 'var(--ivory)' }}>
                {uploadState === 'uploading'
                  ? (hi ? 'टेक्स्ट निकाल रहे हैं...' : 'Extracting Text...')
                  : (hi ? 'AI विश्लेषण हो रहा है...' : 'AI Analyzing Document...')}
              </h3>
              <p style={{ color: 'var(--beige-dim)', marginBottom: 28, fontSize: 14 }}>
                {hi ? 'IPC, CrPC और संविधान से जानकारी ली जा रही है...' : 'Referencing IPC, CrPC, and Constitution of India...'}
              </p>
              <div className="progress-bar" style={{ maxWidth: 400, margin: '0 auto' }}>
                <motion.div className="progress-fill" animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
              </div>
              <p style={{ color: 'var(--gold)', fontSize: 12, marginTop: 10, letterSpacing: '0.04em' }}>{fileName}</p>
              <AnalysisSkeleton />
            </motion.div>
          )}

          {/* ERROR */}
          {uploadState === 'error' && (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ maxWidth: 480, margin: '80px auto', textAlign: 'center' }}>
              <div style={{
                width: 76, height: 76, background: 'rgba(192,57,43,0.12)',
                border: '1px solid rgba(192,57,43,0.3)',
                borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 20px'
              }}>
                <AlertTriangle size={32} color="var(--danger)" />
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 10, color: 'var(--danger)' }}>
                {hi ? 'विश्लेषण विफल' : 'Analysis Failed'}
              </h3>
              <p style={{ color: 'var(--beige-dim)', marginBottom: 20, fontSize: 14, lineHeight: 1.6 }}>
                {hi ? 'कृपया दस्तावेज़ की जाँच करें और फिर प्रयास करें।' : 'Please check the document is clear and readable, then try again.'}
              </p>
              <button className="btn-primary" onClick={reset}>{hi ? 'पुनः प्रयास' : 'Try Again'}</button>
            </motion.div>
          )}

          {/* DONE */}
          {uploadState === 'done' && analysisResult && (
            <motion.div key="results" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>

              {/* Results header */}
              <div style={{
                display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
                marginBottom: 24, flexWrap: 'wrap', gap: 14
              }}>
                <div>
                  <div className="section-tag" style={{ marginBottom: 8 }}>
                    <CheckCircle size={11} /> {hi ? 'विश्लेषण पूर्ण' : 'Analysis Complete'}
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(18px,2.5vw,28px)', fontWeight: 600, color: 'var(--ivory)', marginBottom: 4 }}>
                    {analysisResult.documentType || fileName}
                  </h2>
                  <p style={{ color: 'var(--beige-dim)', fontSize: 12 }}>📄 {fileName}</p>
                  {extractionMeta && (
                    <div className="extraction-badge" style={{ marginTop: 8 }}>
                      <ScanLine size={12} />
                      {extractionMeta.method === 'ocr-space-api' ? 'Scanned OCR'
                        : extractionMeta.method === 'tesseract-ocr' ? 'Hindi+English OCR'
                        : extractionMeta.method === 'pdf-parse' ? 'Digital PDF'
                        : 'Direct Input'}
                      <span style={{ opacity: 0.6 }}>·</span>
                      <span>{extractionMeta.wordCount || 0} words</span>
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className={`risk-badge ${analysisResult.riskLevel}`}>
                    {analysisResult.riskLevel === 'HIGH' ? '🔴' : analysisResult.riskLevel === 'MEDIUM' ? '🟡' : '🟢'} {analysisResult.riskLevel} {hi ? 'जोखिम' : 'RISK'}
                  </span>
                  <button onClick={() => speakingId === 'analysis' ? stop() : speak(`${analysisResult.summary}. ${analysisResult.simplifiedExplanation}`, language, 'analysis')}
                    className="btn-ghost" style={{ fontSize: 12, padding: '7px 12px' }}>
                    {speakingId === 'analysis' ? <VolumeX size={13} /> : <Volume2 size={13} />}
                    {speakingId === 'analysis' ? 'Stop' : 'Listen'}
                  </button>
                  <button onClick={() => setViewMode(viewMode === 'analysis' ? 'sidebyside' : 'analysis')}
                    className="btn-ghost" style={{ fontSize: 12, padding: '7px 12px' }}>
                    <BarChart2 size={13} /> {viewMode === 'analysis' ? 'Side by Side' : 'Analysis'}
                  </button>
                </div>
              </div>

              {/* Side by Side */}
              {viewMode === 'sidebyside' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="responsive-two-column" style={{ marginBottom: 24 }}>
                  <div className="glass-card" style={{ padding: 24 }}>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 15, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <FileText size={15} color="var(--gold)" /> {hi ? 'मूल टेक्स्ट' : 'Original Text'}
                    </h3>
                    <p style={{ color: 'var(--beige-dim)', fontSize: 13, lineHeight: 1.8, whiteSpace: 'pre-wrap', maxHeight: 400, overflow: 'auto' }}>
                      {extractedText}
                    </p>
                  </div>
                  <div className="glass-card" style={{ padding: 24, background: 'rgba(201,168,76,0.04)', borderColor: 'var(--border-hi)' }}>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 15, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Zap size={15} color="var(--gold)" /> {hi ? 'सरल संस्करण' : 'Simplified Version'}
                    </h3>
                    <p style={{ color: 'var(--ivory)', fontSize: 14, lineHeight: 1.9 }}>
                      {analysisResult.simplifiedExplanation}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Main Grid */}
              <div className={`analysis-layout ${showChat ? 'with-chat' : ''}`}
                style={{ display: 'grid', gridTemplateColumns: showChat ? '1fr 370px' : '1fr', gap: 24 }}>
                <div>
                  {/* Fraud Warning */}
                  {analysisResult.fraudWarning && (
                    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
                      style={{
                        background: 'rgba(192,57,43,0.10)', border: '1px solid rgba(192,57,43,0.3)',
                        borderRadius: 14, padding: '18px 20px', marginBottom: 18,
                        display: 'flex', alignItems: 'flex-start', gap: 14
                      }}>
                      <AlertTriangle size={20} color="var(--danger)" style={{ flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--danger)', marginBottom: 5, fontSize: 14 }}>
                          🚨 {hi ? 'धोखाधड़ी चेतावनी' : 'FRAUD ALERT'}
                        </div>
                        <p style={{ color: 'var(--ivory)', fontSize: 13, lineHeight: 1.65 }}>{analysisResult.fraudWarning}</p>
                      </div>
                    </motion.div>
                  )}

                  {/* Emotional support */}
                  {analysisResult.emotionalSupport && (
                    <div className="glass-card" style={{ padding: '16px 18px', marginBottom: 16, background: 'rgba(201,168,76,0.04)', borderColor: 'var(--border-hi)' }}>
                      <p style={{ color: 'var(--beige)', fontSize: 13, lineHeight: 1.7, fontStyle: 'italic' }}>
                        💙 {analysisResult.emotionalSupport}
                      </p>
                    </div>
                  )}

                  {/* Summary + Risk */}
                  <div className="summary-risk-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 290px', gap: 18, marginBottom: 18 }}>
                    <div className="glass-card" style={{ padding: 26 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ivory)' }}>
                          <FileText size={14} color="var(--gold)" /> {hi ? 'सरल सारांश' : 'Simple Summary'}
                        </h3>
                        <button onClick={() => copyText(analysisResult.summary)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--beige-dim)', padding: 4 }}>
                          <Copy size={13} />
                        </button>
                      </div>
                      <p style={{ color: 'var(--ivory)', lineHeight: 1.8, fontSize: 14 }}>{analysisResult.summary}</p>
                      <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--gold)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                          {hi ? 'कानूनी अर्थ' : 'Legal Meaning'}
                        </div>
                        <p style={{ color: 'var(--beige-dim)', fontSize: 13, lineHeight: 1.7 }}>{analysisResult.legalMeaning}</p>
                      </div>
                    </div>
                    <RiskMeter riskScore={analysisResult.riskScore} riskLevel={analysisResult.riskLevel} riskExplanation={analysisResult.riskExplanation} language={language} />
                  </div>

                  {/* Key Points */}
                  {analysisResult.keyPoints?.length > 0 && (
                    <div className="glass-card" style={{ padding: 26, marginBottom: 18 }}>
                      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 15, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ivory)' }}>
                        <Shield size={14} color="var(--gold)" /> {hi ? 'मुख्य बिंदु' : 'Key Points'}
                      </h3>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
                        {analysisResult.keyPoints.map((pt, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, background: 'var(--gold-dim)', borderRadius: 10, padding: '10px 13px' }}>
                            <span style={{ color: 'var(--gold)', fontWeight: 700, flexShrink: 0, fontSize: 12, marginTop: 1 }}>{String(i + 1).padStart(2, '0')}</span>
                            <span style={{ fontSize: 13, color: 'var(--ivory)', lineHeight: 1.5 }}>{pt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Do / Avoid */}
                  <div className="responsive-two-column" style={{ marginBottom: 18 }}>
                    <div className="glass-card" style={{ padding: 26, background: 'rgba(76,175,125,0.05)', borderColor: 'rgba(76,175,125,0.15)' }}>
                      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle size={14} /> {hi ? '✅ क्या करें' : '✅ What You Should Do'}
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                        {analysisResult.whatToDo?.map((a, i) => (
                          <div key={i} style={{ display: 'flex', gap: 9, alignItems: 'flex-start' }}>
                            <span style={{ width: 20, height: 20, background: 'rgba(76,175,125,0.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: 'var(--success)', flexShrink: 0 }}>{i + 1}</span>
                            <span style={{ fontSize: 13, color: 'var(--ivory)', lineHeight: 1.55 }}>{a}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="glass-card" style={{ padding: 26, background: 'rgba(192,57,43,0.05)', borderColor: 'rgba(192,57,43,0.15)' }}>
                      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <X size={14} /> {hi ? '❌ क्या न करें' : '❌ What To Avoid'}
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                        {analysisResult.whatToAvoid?.map((item, i) => (
                          <div key={i} style={{ display: 'flex', gap: 9, alignItems: 'flex-start' }}>
                            <span style={{ width: 20, height: 20, background: 'rgba(192,57,43,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: 'var(--danger)', flexShrink: 0 }}>✕</span>
                            <span style={{ fontSize: 13, color: 'var(--ivory)', lineHeight: 1.55 }}>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Timeline */}
                  {analysisResult.timelineSteps?.length > 0 && <TimelineSteps steps={analysisResult.timelineSteps} language={language} />}

                  {/* Laws */}
                  {analysisResult.relevantLaws?.length > 0 && <LawReferencePanel laws={analysisResult.relevantLaws} language={language} />}

                  {/* Simplified Explanation */}
                  {analysisResult.simplifiedExplanation && viewMode === 'analysis' && (
                    <div className="glass-card" style={{ padding: 26, marginTop: 18, background: 'rgba(201,168,76,0.04)', borderColor: 'var(--border-hi)' }}>
                      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Zap size={14} /> {hi ? '🧠 आसान भाषा में' : "🧠 Explain Like I'm 15"}
                      </h3>
                      <p style={{ color: 'var(--ivory)', fontSize: 14, lineHeight: 1.9 }}>{analysisResult.simplifiedExplanation}</p>
                    </div>
                  )}

                  {/* Disclaimer */}
                  <div style={{
                    marginTop: 22, padding: '14px 18px',
                    background: 'rgba(201,168,76,0.04)',
                    border: '1px solid rgba(201,168,76,0.15)',
                    borderRadius: 12
                  }}>
                    <p style={{ fontSize: 12, color: 'var(--beige-dim)', lineHeight: 1.65 }}>
                      ⚖️ <strong style={{ color: 'var(--gold)' }}>Disclaimer:</strong> This AI analysis is for informational purposes only and does not constitute legal advice. Please consult a qualified Advocate for professional guidance. Free legal aid: <strong>NALSA 15100</strong>.
                    </p>
                  </div>
                </div>

                {/* Chat Panel */}
                <AnimatePresence>
                  {showChat && (
                    <motion.div initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 28 }}>
                      <ChatPanel documentText={extractedText} language={language} onClose={() => setShowChat(false)} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
