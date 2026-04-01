import React, { memo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { COLORS } from '../../utils/constants.js';

/**
 * GridTile — single tile.
 * React.memo with custom comparator — only re-renders when tile data changes.
 * onClick receives the DOMRect of the tile for particle positioning.
 */
const GridTile = memo(function GridTile({ tile, tileSize, rowIndex, onClick, phase }) {
  const ref = useRef(null);
  const { type, collected, blinking, number } = tile;

  const handleClick = () => {
    if (collected || blinking || phase !== 'playing') return;
    const rect = ref.current?.getBoundingClientRect() ?? null;
    onClick(rect);
  };

  const getBg = () => {
    if (blinking)  return '#ffffff';
    if (collected) return 'rgba(59, 130, 246, 0.15)'; // Dim blue to show it was collected
    switch (type) {
      case 'blue':  return COLORS.BLUE;
      case 'red':   return COLORS.RED;
      case 'green': return COLORS.GREEN;
      case 'black': return COLORS.BLACK_TILE;
      default:      return COLORS.BLACK_TILE;
    }
  };

  const getBorder = () => {
    if (blinking) return '1px solid rgba(255,255,255,0.04)';
    if (collected) return '1px solid rgba(59, 130, 246, 0.4)';
    switch (type) {
      case 'blue': return `1px solid ${COLORS.BLUE}`;
      case 'red':  return `1px solid ${COLORS.RED}`;
      case 'green': return `1px solid ${COLORS.GREEN}`;
      default:     return '1px solid rgba(255,255,255,0.04)'; // Faint grid line for empty space
    }
  };

  const getBoxShadow = () => {
    if (blinking) return 'none';
    if (collected) return 'inset 0 0 10px rgba(59, 130, 246, 0.3)';
    switch (type) {
      case 'blue': return `0 0 8px ${COLORS.BLUE_GLOW}`;
      case 'red':  return `0 0 8px ${COLORS.RED_GLOW}`;
      default:     return 'none';
    }
  };

  const getAnimation = () => {
    if (collected) return 'none';
    if (blinking)  return 'blink-red 0.3s ease-in-out infinite';
    return 'none'; // pure solid colors
  };

  const getNumColor = () => {
    if (collected) return 'rgba(255,255,255,0.85)';
    return (type === 'green') ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.9)';
  };

  const fontSize = `clamp(6px, ${tileSize * 0.28}px, 11px)`;
  const isClickable = !collected && !blinking && (type === 'blue' || type === 'red') && phase === 'playing';

  return (
    <motion.div
      ref={ref}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 20,
        delay: rowIndex * 0.025, // Initial cascade
      }}
      onClick={handleClick}
      style={{
        width: tileSize,
        height: tileSize,
        background: getBg(),
        border: getBorder(),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: isClickable ? 'pointer' : 'default',
        boxSizing: 'border-box',
        boxShadow: getBoxShadow(),
        animation: getAnimation(),
        userSelect: 'none',
        flexShrink: 0,
        borderRadius: 2,
        transition: 'background 0s, border 0s', // instant switch
      }}
    >
      <span style={{
        fontSize,
        fontFamily: "'Courier New', monospace",
        color: getNumColor(),
        lineHeight: 1,
        pointerEvents: 'none',
        fontWeight: 600,
      }}>
        {number}
      </span>
    </motion.div>
  );
}, (prev, next) =>
  prev.tile.type      === next.tile.type      &&
  prev.tile.collected === next.tile.collected  &&
  prev.tile.blinking  === next.tile.blinking   &&
  prev.tileSize       === next.tileSize        &&
  prev.phase          === next.phase
);

export default GridTile;
