import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { COLORS } from '../../utils/constants.js';

/**
 * GameOverScreen — WIN or LOSE full-screen overlay
 */
export default function GameOverScreen({ result, score, tilesCollected, timeRemaining, bestCombo, onRetry, onNewGame }) {
  const isWin = result === 'win';

  const glowColor = isWin ? COLORS.GREEN : COLORS.RED;
  const title = isWin ? 'Win' : 'Lose';
  const subtitle = isWin ? 'All blue points collected within the time limit' : 'Timer runs out or all 5 lives are lost';
  const emoji = isWin ? '🏆' : '💀';

  const stats = [
    { label: 'FINAL SCORE',     value: score,          color: '#00d4ff' },
    { label: 'BLUES COLLECTED', value: tilesCollected,  color: COLORS.BLUE },
    { label: 'TIME REMAINING',  value: `${timeRemaining}s`, color: isWin ? COLORS.GREEN : COLORS.RED },
    { label: 'BEST COMBO',      value: `×${bestCombo}`, color: '#facc15' },
  ];

  const btnBase = {
    padding: '12px 32px',
    borderRadius: 40,
    fontFamily: "'Courier New', monospace",
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: 4,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(0,0,0,0.88)',
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Radial glow behind card */}
        <div style={{
          position: 'absolute',
          width: 700, height: 700,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${glowColor}22 0%, transparent 65%)`,
          pointerEvents: 'none',
        }} />

        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          style={{
            background: 'rgba(4,4,12,0.95)',
            border: `1px solid ${glowColor}44`,
            borderRadius: 20,
            padding: '48px 44px',
            maxWidth: 520,
            width: '90%',
            textAlign: 'center',
            position: 'relative',
            boxShadow: `0 0 60px ${glowColor}33`,
            fontFamily: "'Courier New', monospace",
          }}
        >
          {/* Emoji */}
          <div style={{
            fontSize: 72,
            lineHeight: 1,
            marginBottom: 20,
            filter: `drop-shadow(0 0 16px ${glowColor})`,
            animation: isWin ? 'none' : 'none',
          }}>
            {emoji}
          </div>

          {/* Title */}
          <motion.h2
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.15, 1] }}
            transition={{ type: 'spring', stiffness: 250, damping: 14, delay: 0.15 }}
            style={{
              fontSize: 26,
              fontWeight: 900,
              letterSpacing: 6,
              color: glowColor,
              textShadow: `0 0 20px ${glowColor}`,
              margin: '0 0 8px',
              animation: isWin ? 'none' : 'glitch 3s ease-in-out infinite',
            }}
          >
            {title}
          </motion.h2>

          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 10, letterSpacing: 3, marginBottom: 32 }}>
            {subtitle}
          </p>

          {/* Stats grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            marginBottom: 36,
          }}>
            {stats.map(({ label, value, color }) => (
              <div key={label} style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 10,
                padding: '14px 12px',
              }}>
                <div style={{ fontSize: 22, fontWeight: 700, color, letterSpacing: 1, marginBottom: 4 }}>
                  {value}
                </div>
                <div style={{ fontSize: 9, letterSpacing: 3, color: 'rgba(255,255,255,0.35)' }}>
                  {label}
                </div>
              </div>
            ))}
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: `0 0 20px ${glowColor}66` }}
              whileTap={{ scale: 0.96 }}
              onClick={onRetry}
              style={{
                ...btnBase,
                background: `${glowColor}22`,
                border: `1px solid ${glowColor}88`,
                color: glowColor,
              }}
            >
              RETRY
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(255,255,255,0.15)' }}
              whileTap={{ scale: 0.96 }}
              onClick={onNewGame}
              style={{
                ...btnBase,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: 'rgba(255,255,255,0.7)',
              }}
            >
              NEW GAME
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
