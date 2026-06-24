import React from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';

const PRIORITY = {
  HIGH:   { bg: 'rgba(192,57,43,0.10)',  border: 'rgba(192,57,43,0.28)',  color: '#E74C3C', dot: '#E74C3C' },
  MEDIUM: { bg: 'rgba(212,160,23,0.10)', border: 'rgba(212,160,23,0.28)', color: '#F0C040', dot: '#F0C040' },
  LOW:    { bg: 'rgba(76,175,125,0.10)', border: 'rgba(76,175,125,0.25)', color: '#5CCA8A', dot: '#5CCA8A' },
};

export default function TimelineSteps({ steps = [], language }) {
  if (!steps.length) return null;
  const hi = language === 'hi';

  return (
    <div className="glass-card" style={{ padding: 26, marginTop: 18 }}>
      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 15, fontWeight: 700, marginBottom: 22, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ivory)' }}>
        <Clock size={15} color="var(--gold)" />
        {hi ? '📌 कार्य योजना' : '📌 Action Timeline'}
      </h3>

      <div style={{ position: 'relative' }}>
        {/* Vertical line */}
        <div style={{ position: 'absolute', left: 19, top: 12, bottom: 12, width: 2, background: 'var(--border)', borderRadius: 1 }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {steps.map((step, i) => {
            const t = PRIORITY[step.priority] || PRIORITY.MEDIUM;
            return (
              <motion.div key={i} initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                {/* Circle */}
                <div style={{
                  width: 40, height: 40, flexShrink: 0,
                  background: t.bg, border: `2px solid ${t.dot}`, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  position: 'relative', zIndex: 1
                }}>
                  <span style={{ fontFamily: 'var(--font-serif)', fontSize: 14, fontWeight: 700, color: t.color }}>{step.step}</span>
                </div>
                {/* Card */}
                <div style={{ flex: 1, background: t.bg, border: `1px solid ${t.border}`, borderRadius: 12, padding: '12px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                    <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--ivory)' }}>{step.action}</span>
                    <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                      {step.timeframe && (
                        <span style={{ fontSize: 11, padding: '2px 9px', background: 'rgba(255,255,255,0.05)', borderRadius: 20, color: 'var(--beige-dim)', fontWeight: 600 }}>
                          ⏱ {step.timeframe}
                        </span>
                      )}
                      <span style={{ fontSize: 10, padding: '2px 7px', background: `${t.color}20`, color: t.color, borderRadius: 20, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {step.priority}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div style={{ marginTop: 18, padding: '12px 15px', background: 'rgba(201,168,76,0.05)', border: '1px solid var(--border)', borderRadius: 10 }}>
        <p style={{ fontSize: 12, color: 'var(--beige-dim)' }}>
          📞 {hi ? 'मुफ्त कानूनी सहायता: NALSA हेल्पलाइन 15100' : 'Free legal help: NALSA Helpline 15100 | Delhi: 1516 | nalsa.gov.in'}
        </p>
      </div>
    </div>
  );
}
