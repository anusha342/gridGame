import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GAME_CONFIG, COLORS } from '../../utils/constants.js';

/**
 * GameHUD — lives, timer bar, score, combo, pattern indicator
 */
export default function GameHUD({ lives, timeRemaining, score, combo, pattern, blueRemaining }) {
  const totalTime = GAME_CONFIG.TIMER_SECONDS;
  const ratio     = timeRemaining / totalTime;
  const isLow     = timeRemaining <= 5;
  const isMid     = ratio > 0.3 && ratio <= 0.6;

  const timerColor = ratio > 0.6
    ? COLORS.GREEN
    : isMid ? '#f59e0b'
    : COLORS.RED;

  const patternColor = pattern === 1 ? COLORS.GREEN : COLORS.RED;

  const mins = Math.floor(timeRemaining / 60);
  const secs = timeRemaining % 60;
  const timeStr = `${mins}:${String(secs).padStart(2, '0')}`;

  const hudStyle = {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    background: 'rgba(4,4,12,0.97)',
    backdropFilter: 'blur(8px)',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
    padding: '10px 20px 6px',
    boxShadow: '0 2px 20px rgba(0,0,0,0.6)',
    fontFamily: "'Courier New', monospace",
  };

  return (
    <div style={hudStyle}>
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>

        {/* Lives */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 10, letterSpacing: 3, color: 'rgba(255,255,255,0.5)', marginRight: 4 }}>LIVES</span>
          {Array.from({ length: GAME_CONFIG.STARTING_LIVES }).map((_, i) => (
            <motion.span
              key={i}
              animate={i === lives ? { scale: [1, 1.5, 0.8, 1] } : {}}
              transition={{ duration: 0.4 }}
              style={{
                fontSize: 18,
                filter: i < lives ? 'drop-shadow(0 0 6px #ef4444)' : 'grayscale(1) brightness(0.3)',
                lineHeight: 1,
              }}
            >
              {i < lives ? '❤️' : '🖤'}
            </motion.span>
          ))}
        </div>

        {/* Score */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <motion.span
            key={score}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
            style={{ fontSize: 28, fontWeight: 700, color: '#00d4ff', letterSpacing: 2, lineHeight: 1, textShadow: '0 0 12px rgba(0,212,255,0.6)' }}
          >
            {score}
          </motion.span>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', letterSpacing: 3 }}>PTS</span>
        </div>

        {/* Timer digit */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 10, letterSpacing: 3, color: 'rgba(255,255,255,0.5)' }}>TIME</span>
          <span style={{ fontSize: 22, fontWeight: 700, color: timerColor, letterSpacing: 2 }}>
            {timeStr}
          </span>
        </div>

        {/* Blue remaining */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{ fontSize: 20, fontWeight: 700, color: COLORS.BLUE, letterSpacing: 1 }}>{blueRemaining}</span>
          <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.4)', letterSpacing: 3 }}>LEFT</span>
        </div>

        {/* Pattern indicator */}
        <div style={{
          padding: '4px 10px',
          border: `1px solid ${patternColor}`,
          borderRadius: 4,
          boxShadow: `0 0 8px ${patternColor}55`,
        }}>
          <span style={{ fontSize: 10, color: patternColor, letterSpacing: 3, fontWeight: 700 }}>
            PATTERN {String(pattern).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Timer bar */}
      <div
        style={{
          marginTop: 8,
          height: 6,
          background: 'rgba(255,255,255,0.08)',
          borderRadius: 3,
          overflow: 'hidden',
          animation: isLow ? 'timerShake 0.3s ease-in-out infinite' : 'none',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${(timeRemaining / totalTime) * 100}%`,
            background: timerColor,
            transition: 'width 1s linear, background 0.5s ease',
            borderRadius: 3,
            boxShadow: `0 0 8px ${timerColor}88`,
          }}
        />
      </div>

      {/* Combo toast */}
      <AnimatePresence>
        {combo >= 2 && (
          <motion.div
            key={`combo-${combo}`}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            style={{
              position: 'absolute',
              right: 20,
              top: 70,
              fontSize: 14,
              color: COLORS.COMBO,
              letterSpacing: 3,
              fontWeight: 700,
              fontFamily: "'Courier New', monospace",
              textShadow: `0 0 12px ${COLORS.COMBO}`,
              zIndex: 200,
            }}
          >
            ×{combo} COMBO!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
