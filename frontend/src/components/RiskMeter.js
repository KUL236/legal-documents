import React from 'react';
import { motion } from 'framer-motion';

export default function RiskMeter({ riskScore = 50, riskLevel = 'MEDIUM', riskExplanation, language }) {
  const score = Math.min(Math.max(riskScore, 0), 100);
  const hi = language === 'hi';

  const palette = {
    HIGH:   { stroke: '#E74C3C', bg: 'rgba(192,57,43,0.14)',  border: 'rgba(192,57,43,0.35)',  emoji: '🔴', label: hi ? 'उच्च जोखिम' : 'HIGH RISK' },
    MEDIUM: { stroke: '#F0C040', bg: 'rgba(212,160,23,0.14)', border: 'rgba(212,160,23,0.35)', emoji: '🟡', label: hi ? 'मध्यम जोखिम' : 'MEDIUM RISK' },
    LOW:    { stroke: '#5CCA8A', bg: 'rgba(76,175,125,0.14)', border: 'rgba(76,175,125,0.3)',  emoji: '🟢', label: hi ? 'कम जोखिम' : 'LOW RISK' },
  };
  const theme = palette[riskLevel] || palette.MEDIUM;

  // Arc math
  const r = 78, cx = 110, cy = 108;
  const startDeg = -210, totalDeg = 240;
  const toRad = d => (d * Math.PI) / 180;
  const pt = (deg, radius) => ({
    x: cx + radius * Math.cos(toRad(deg)),
    y: cy + radius * Math.sin(toRad(deg)),
  });
  const arcPath = (a, b, rad) => {
    const s = pt(a, rad), e = pt(b, rad);
    const large = Math.abs(b - a) > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${rad} ${rad} 0 ${large} 1 ${e.x} ${e.y}`;
  };
  const scoreEnd = startDeg + (score / 100) * totalDeg;
  const endDeg   = startDeg + totalDeg;

  return (
    <div className="glass-card" style={{ padding: '24px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 15, fontWeight: 700, marginBottom: 16, width: '100%', textAlign: 'left', color: 'var(--ivory)' }}>
        📊 {hi ? 'जोखिम स्कोर' : 'Risk Score'}
      </h3>

      <svg width="220" height="156" viewBox="0 0 220 156">
        {/* BG track */}
        <path d={arcPath(startDeg, endDeg, r)} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="14" strokeLinecap="round" />
        {/* Zone bands */}
        <path d={arcPath(startDeg, startDeg + totalDeg * 0.33, r)} fill="none" stroke="rgba(92,202,138,0.25)"  strokeWidth="14" strokeLinecap="round" />
        <path d={arcPath(startDeg + totalDeg * 0.33, startDeg + totalDeg * 0.66, r)} fill="none" stroke="rgba(240,192,64,0.25)"  strokeWidth="14" strokeLinecap="round" />
        <path d={arcPath(startDeg + totalDeg * 0.66, endDeg, r)} fill="none" stroke="rgba(231,76,60,0.25)"   strokeWidth="14" strokeLinecap="round" />
        {/* Score arc */}
        {score > 0 && (
          <motion.path d={arcPath(startDeg, scoreEnd, r)} fill="none" stroke={theme.stroke} strokeWidth="14" strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: 'easeOut' }} />
        )}
        {/* Needle dot */}
        <motion.circle cx={pt(scoreEnd, r).x} cy={pt(scoreEnd, r).y} r="9"
          fill={theme.stroke} stroke="#0B0B0B" strokeWidth="3"
          initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.2, duration: 0.3 }} />
        {/* Score number */}
        <text x={cx} y={cy + 10} textAnchor="middle" fill="var(--ivory)" fontSize="34" fontWeight="700" fontFamily="'Cormorant Garamond',serif">{score}</text>
        <text x={cx} y={cy + 30} textAnchor="middle" fill="rgba(212,197,169,0.5)" fontSize="11" fontFamily="'Inter',sans-serif">/ 100</text>
        {/* Zone labels */}
        <text x="26"  y="144" fill="rgba(92,202,138,0.7)"  fontSize="10" fontWeight="600">LOW</text>
        <text x="87"  y="152" fill="rgba(240,192,64,0.7)"  fontSize="10" fontWeight="600">MED</text>
        <text x="168" y="144" fill="rgba(231,76,60,0.7)"   fontSize="10" fontWeight="600">HIGH</text>
      </svg>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: 100, padding: '6px 18px', marginTop: 4 }}>
        <span style={{ fontSize: 14 }}>{theme.emoji}</span>
        <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, color: theme.stroke, fontSize: 13 }}>{theme.label}</span>
      </div>

      {riskExplanation && (
        <p style={{ fontSize: 12, color: 'var(--beige-dim)', marginTop: 14, lineHeight: 1.6, textAlign: 'center' }}>
          {riskExplanation}
        </p>
      )}
    </div>
  );
}
