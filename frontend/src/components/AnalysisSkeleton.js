import React from 'react';
import { motion } from 'framer-motion';

function Bone({ w = '100%', h = 18, r = 8, style = {} }) {
  return <div className="shimmer" style={{ width: w, height: h, borderRadius: r, ...style }} />;
}

export default function AnalysisSkeleton() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
      style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Summary + Risk grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 290px', gap: 14 }}>
        <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 11 }}>
          <Bone w="38%" h={13} />
          <Bone h={15} />
          <Bone h={15} />
          <Bone w="75%" h={15} />
          <div style={{ marginTop: 6, paddingTop: 14, borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 9 }}>
            <Bone w="28%" h={11} />
            <Bone h={13} />
            <Bone w="88%" h={13} />
          </div>
        </div>
        <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <Bone w="55%" h={13} />
          <Bone w={160} h={160} r="50%" />
          <Bone w="65%" h={30} r={20} />
        </div>
      </div>
      {/* Two-col */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {[0, 1].map(i => (
          <div key={i} className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 9 }}>
            <Bone w="48%" h={13} />
            {[0, 1, 2, 3].map(j => (
              <div key={j} style={{ display: 'flex', gap: 9 }}>
                <Bone w={20} h={20} r="50%" style={{ flexShrink: 0 }} />
                <Bone h={13} />
              </div>
            ))}
          </div>
        ))}
      </div>
      {/* Law refs */}
      <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 9 }}>
        <Bone w="32%" h={13} />
        {[0, 1, 2].map(i => <Bone key={i} h={44} r={12} />)}
      </div>
    </motion.div>
  );
}
