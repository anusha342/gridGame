import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { COLORS } from '../../utils/constants.js';

/**
 * ParticleBurst — 8 cyan particles that scatter from a tile position
 * Props: { x, y, onDone }
 */
export default function ParticleBurst({ x, y, onDone }) {
  const count = 8;
  const particles = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    const dist  = 30 + Math.random() * 40;
    return {
      tx: Math.cos(angle) * dist,
      ty: Math.sin(angle) * dist,
    };
  });

  useEffect(() => {
    const timer = setTimeout(() => onDone?.(), 450);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div style={{ position: 'absolute', left: x, top: y, pointerEvents: 'none', zIndex: 999 }}>
      {particles.map((p, i) => (
        <motion.div
          key={i}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: p.tx, y: p.ty, opacity: 0, scale: 0.3 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: '#00d4ff',
            boxShadow: '0 0 10px #00d4ff',
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
    </div>
  );
}
