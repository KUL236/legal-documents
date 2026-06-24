import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scale, ChevronDown, ChevronUp } from 'lucide-react';

const TYPE_THEME = {
  'IPC':         { bg: 'rgba(192,57,43,0.10)',  border: 'rgba(192,57,43,0.28)',  color: '#E74C3C', label: 'IPC' },
  'CrPC':        { bg: 'rgba(212,160,23,0.10)', border: 'rgba(212,160,23,0.28)', color: '#F0C040', label: 'CrPC' },
  'Constitution':{ bg: 'rgba(201,168,76,0.10)', border: 'rgba(201,168,76,0.30)', color: '#C9A84C', label: 'Const.' },
  'Special Law': { bg: 'rgba(76,175,125,0.10)', border: 'rgba(76,175,125,0.25)', color: '#5CCA8A', label: 'Special' },
};

export default function LawReferencePanel({ laws = [], language }) {
  const [expanded, setExpanded] = useState(null);
  if (!laws.length) return null;
  const hi = language === 'hi';

  return (
    <div className="glass-card" style={{ padding: 26, marginTop: 18 }}>
      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 15, fontWeight: 700, marginBottom: 18, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ivory)' }}>
        <Scale size={15} color="var(--gold)" />
        {hi ? '📜 संबंधित कानून और धाराएं' : '📜 Relevant Laws & Sections'}
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {laws.map((law, i) => {
          const t = TYPE_THEME[law.type] || TYPE_THEME['Special Law'];
          const open = expanded === i;
          return (
            <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
              style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 12, overflow: 'hidden' }}>
              <button onClick={() => setExpanded(open ? null : i)}
                style={{ width: '100%', padding: '12px 16px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 11, textAlign: 'left', fontFamily: 'var(--font-sans)' }}>
                <span style={{ background: t.color, color: 'white', fontSize: 9, fontWeight: 700, padding: '3px 7px', borderRadius: 5, flexShrink: 0, letterSpacing: '0.05em' }}>
                  {t.label}
                </span>
                <span style={{ fontWeight: 700, fontSize: 13, color: t.color, flexShrink: 0 }}>{law.section}</span>
                <span style={{ fontSize: 13, color: 'var(--ivory)', fontWeight: 600, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {law.title}
                </span>
                {open ? <ChevronUp size={13} color="var(--beige-dim)" /> : <ChevronDown size={13} color="var(--beige-dim)" />}
              </button>
              <AnimatePresence>
                {open && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                    <div style={{ padding: '0 16px 14px', borderTop: `1px solid ${t.border}` }}>
                      <p style={{ fontSize: 13, color: 'var(--beige-dim)', lineHeight: 1.7, marginTop: 10 }}>{law.relevance}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <div style={{ marginTop: 14, padding: '11px 14px', background: 'rgba(201,168,76,0.05)', borderRadius: 9 }}>
        <p style={{ fontSize: 12, color: 'var(--beige-dim)' }}>
          💡 {hi ? 'किसी भी कानून पर क्लिक करके विवरण देखें।' : 'Click any section to expand details. Sourced from Indian legal knowledge base.'}
        </p>
      </div>
    </div>
  );
}
