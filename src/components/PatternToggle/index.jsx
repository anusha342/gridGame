import React from 'react';
import { COLORS } from '../../utils/constants.js';

/**
 * PatternToggle — P1 / P2 manual switch button shown during play
 */
export default function PatternToggle({ currentPattern, onSwitch, disabled }) {
  const next = currentPattern === 1 ? 2 : 1;
  const color = currentPattern === 1 ? COLORS.GREEN : COLORS.RED;
  const nextColor = next === 1 ? COLORS.GREEN : COLORS.RED;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{
        fontFamily: "'Courier New', monospace",
        fontSize: 10,
        letterSpacing: 3,
        color: 'rgba(255,255,255,0.4)',
      }}>
        PATTERN
      </span>

      <div style={{ display: 'flex', gap: 6 }}>
        {[1, 2].map(p => (
          <button
            key={p}
            onClick={() => !disabled && p !== currentPattern && onSwitch(p)}
            disabled={disabled || p === currentPattern}
            style={{
              width: 36,
              height: 28,
              borderRadius: 4,
              border: `1px solid ${p === currentPattern ? color : 'rgba(255,255,255,0.2)'}`,
              background: p === currentPattern
                ? `${color}22`
                : 'rgba(255,255,255,0.04)',
              color: p === currentPattern ? color : 'rgba(255,255,255,0.4)',
              fontFamily: "'Courier New', monospace",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 1,
              cursor: disabled || p === currentPattern ? 'default' : 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: p === currentPattern ? `0 0 8px ${color}44` : 'none',
            }}
          >
            P{p}
          </button>
        ))}
      </div>
    </div>
  );
}
