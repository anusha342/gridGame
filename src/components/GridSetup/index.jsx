import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { GAME_CONFIG, COLORS } from '../../utils/constants.js';
import { generatePattern } from '../../engine/PatternEngine.js';
import { generateFigureCoordinates } from '../../utils/figureShape.js';
import { TILE_TYPES } from '../../utils/constants.js';

/**
 * GridSetup — Input form before game starts
 */
export default function GridSetup({ onStart }) {
  const [rows, setRows] = useState(String(GAME_CONFIG.DEFAULT_ROWS));
  const [cols, setCols] = useState(String(GAME_CONFIG.DEFAULT_COLS));
  const [rowErr, setRowErr] = useState('');
  const [colErr, setColErr] = useState('');

  const validate = () => {
    let ok = true;
    if (Number(rows) < GAME_CONFIG.MIN_ROWS) { setRowErr(`Min ${GAME_CONFIG.MIN_ROWS} rows`); ok = false; }
    else setRowErr('');
    if (Number(cols) < GAME_CONFIG.MIN_COLS) { setColErr(`Min ${GAME_CONFIG.MIN_COLS} cols`); ok = false; }
    else setColErr('');
    return ok;
  };

  const handleStart = () => {
    if (validate()) onStart(Number(rows), Number(cols));
  };

  const inputStyle = {
    background: 'rgba(5, 5, 12, 0.8)',
    border: '1px solid rgba(0, 198, 255, 0.5)',
    borderRadius: 4,
    color: '#00c6ff',
    fontFamily: "'Courier New', monospace",
    fontSize: 22,
    fontWeight: 700,
    padding: '12px 16px',
    width: '100%',
    outline: 'none',
    boxShadow: 'inset 0 0 10px rgba(0, 198, 255, 0.1), 0 0 15px rgba(0, 198, 255, 0.2)',
    transition: 'all 0.3s ease',
  };

  const labelStyle = {
    fontFamily: "'Courier New', monospace",
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: 4,
    color: 'rgba(255,255,255,0.7)',
    display: 'block',
    marginBottom: 10,
    textTransform: 'uppercase',
  };

  return (
    <div style={{
      width: '100%',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      position: 'relative',
      zIndex: 10,
    }}>
      {/* Extreme Radial glow behind card */}
      <div style={{
        position: 'absolute',
        width: '100vw', height: '100vh',
        background: 'radial-gradient(circle at 50% 50%, rgba(0,0,255,0.15) 0%, transparent 60%)',
        top: 0, left: 0, pointerEvents: 'none',
      }} />

      {/* Futuristic Holographic Panel */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        style={{
          background: 'rgba(2, 2, 8, 0.4)',
          border: '1px solid rgba(0, 198, 255, 0.3)',
          borderTop: '2px solid #00c6ff',
          borderBottom: '2px solid #ff0000',
          borderRadius: 4,
          padding: '60px 50px',
          width: '100%',
          maxWidth: 600,
          backdropFilter: 'blur(20px)',
          boxShadow: '0 20px 80px rgba(0,0,0,0.8), 0 0 50px rgba(0,0,255,0.2)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: 50 }}>
          <motion.h1
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
            style={{
              fontSize: 54,
              fontWeight: 900,
              letterSpacing: 14,
              margin: 0,
              color: '#ffffff',
              fontFamily: "'Courier New', monospace",
              lineHeight: 1.1,
              animation: 'cyberGlitch 4s infinite',
            }}
          >
            CIPHER<br/>GRID
          </motion.h1>
          <div style={{
            color: '#00ff00', fontSize: 13, letterSpacing: 8, marginTop: 16,
            textShadow: '0 0 10px #00ff00', fontWeight: 600
          }}>
            SYSTEM DEPLOYMENT // Q2
          </div>
        </div>

        {/* Form Inputs */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30, marginBottom: 40 }}>
          <motion.div whileFocus={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
            <label style={labelStyle}>Matrix Rows</label>
            <input
              type="number"
              min={10}
              max={50}
              value={rows}
              onChange={e => setRows(e.target.value)}
              style={{ ...inputStyle, borderColor: rowErr ? COLORS.RED : 'rgba(0, 198, 255, 0.5)' }}
            />
            {rowErr && <span style={{ color: COLORS.RED, fontSize: 11, marginTop: 8, display: 'block', textShadow: '0 0 8px red' }}>{rowErr}</span>}
          </motion.div>
          <motion.div whileFocus={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
            <label style={labelStyle}>Matrix Cols</label>
            <input
              type="number"
              min={10}
              max={50}
              value={cols}
              onChange={e => setCols(e.target.value)}
              style={{ ...inputStyle, borderColor: colErr ? COLORS.RED : 'rgba(0, 198, 255, 0.5)' }}
            />
            {colErr && <span style={{ color: COLORS.RED, fontSize: 11, marginTop: 8, display: 'block', textShadow: '0 0 8px red' }}>{colErr}</span>}
          </motion.div>
        </div>

        {/* Start button */}
        <motion.button
          whileHover={{ 
            scale: 1.02, 
            boxShadow: '0 0 40px rgba(0, 198, 255, 0.6), inset 0 0 20px rgba(0, 198, 255, 0.4)',
            background: 'linear-gradient(90deg, #0000ff, #00c6ff)'
          }}
          whileTap={{ scale: 0.96 }}
          onClick={handleStart}
          style={{
            width: '100%',
            padding: '20px 0',
            borderRadius: 4,
            border: '1px solid #00c6ff',
            background: 'linear-gradient(90deg, rgba(0,0,255,0.8), rgba(0,198,255,0.5))',
            color: '#ffffff',
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: 8,
            fontFamily: "'Courier New', monospace",
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            textShadow: '0 0 10px rgba(255,255,255,0.5)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          EXECUTE PROTOCOL →
        </motion.button>

        {/* Legend */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 30 }}>
          {[
            { color: '#0000ff', label: 'TARGET', glow: '0 0 10px #0000ff' },
            { color: '#ff0000', label: 'DANGER', glow: '0 0 10px #ff0000' },
            { color: '#00ff00', label: 'NEUTRAL', glow: '0 0 10px #00ff00' },
          ].map(({ color, label, glow }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 12, height: 12, background: color, boxShadow: glow }} />
              <span style={{ fontSize: 10, color: '#fff', letterSpacing: 3, fontWeight: 700 }}>{label}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
