import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { useGameState }  from '../hooks/useGameState.js';
import { useGameTimer }  from '../hooks/useGameTimer.js';
import { GAME_CONFIG, COLORS, TILE_TYPES } from '../utils/constants.js';
import { getPattern2DynamicType } from '../engine/PatternEngine.js';

import GridSetup       from '../components/GridSetup/index.jsx';
import GameGrid        from '../components/GameGrid/index.jsx';
import GameHUD         from '../components/GameHUD/index.jsx';
import PatternToggle   from '../components/PatternToggle/index.jsx';
import GameOverScreen  from '../components/GameOverScreen/index.jsx';
import ParticleBurst   from '../components/ParticleBurst/index.jsx';

function getRectPath(rStart, rEnd, cStart, cEnd) {
  const path = [];
  for (let c = cStart; c < cEnd; c++) path.push({ r: rStart, c: c });
  for (let r = rStart; r < rEnd; r++) path.push({ r: r, c: cEnd });
  for (let c = cEnd; c > cStart; c--) path.push({ r: rEnd, c: c });
  for (let r = rEnd; r > rStart; r--) path.push({ r: r, c: cStart });
  return path;
}

function getSnakeBody(path, tick, length) {
  if (!path.length) return [];
  const body = [];
  for (let i = 0; i < length; i++) {
    const idx = (tick - i) % path.length;
    body.push(path[(idx + path.length) % path.length]);
  }
  return body;
}

/**
 * GridGame — ROOT ORCHESTRATOR
 * ZERO game logic here. Only wires hooks → components.
 */
export default function GridGame() {
  const { state, actions } = useGameState();
  const {
    phase, grid, lives, score, pattern, rows, cols,
    result, combo, bestCombo, shaking, blueRemaining,
    timeRemaining, tilesCollected,
  } = state;

  // Particles state: array of { id, x, y }
  const [particles, setParticles] = useState([]);
  const gridContainerRef = useRef(null);

  // ── Stable timer callbacks (avoids recreating timer on every render) ───────
  const onTick   = useCallback((t) => actions.timeUpdate(t), [actions]);
  const onExpire = useCallback(()  => actions.timeUp(),      [actions]);

  // ── Timer wiring ──────────────────────────────────────────────────────────
  useGameTimer({
    duration:  GAME_CONFIG.TIMER_SECONDS,
    running:   phase === 'playing',
    onTick,
    onExpire,
  });

  // ── Auto-transition P1 → P2 ───────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'transitioning') return;
    const id = setTimeout(() => actions.patternReady(), 700);
    return () => clearTimeout(id);
  }, [phase, actions]);

  // ── Stop shaking after 400ms ───────────────────────────────────────────────
  useEffect(() => {
    if (!shaking) return;
    const id = setTimeout(() => actions.stopShaking(), 400);
    return () => clearTimeout(id);
  }, [shaking, actions]);

  // ── Snake Animation Logic ───────────────────────────────────────────────
  const [snakeTick, setSnakeTick] = useState(0);
  const snakeTickRef = useRef(0);

  useEffect(() => {
    if (phase !== 'playing') return;
    const intv = setInterval(() => {
      setSnakeTick((t) => {
        const next = t + 1;
        snakeTickRef.current = next;
        return next;
      });
    }, 80);
    return () => clearInterval(intv);
  }, [phase]);

  // Compute active snakes based on current tick
  const activeSnakes = useMemo(() => {
    if (phase !== 'playing' || pattern !== 1 || !cols || !rows) return [];
    const outerPath = getRectPath(0, rows - 1, 0, cols - 1);
    const innerPath = getRectPath(2, rows - 3, 2, cols - 3);
    const outSnake = getSnakeBody(outerPath, snakeTick, 4);
    // Inner snake moves exactly synchronously or in reverse
    const inSnake = getSnakeBody(innerPath, snakeTick, 4);
    return [...outSnake, ...inSnake];
  }, [phase, pattern, rows, cols, snakeTick]);

  // ── Red tile blink sequencer ───────────────────────────────────────────────
  const blinkRef = useRef({});
  const handleRedBlink = useCallback((row, col) => {
    const key = `${row}-${col}`;
    if (blinkRef.current[key]) return;
    blinkRef.current[key] = true;

    let count = 0;
    const total = GAME_CONFIG.BLINK_COUNT * 2;
    const iv = setInterval(() => {
      actions.hitRedBlinkTick(row, col);
      count++;
      if (count >= total) {
        clearInterval(iv);
        actions.hitRedEnd(row, col);
        delete blinkRef.current[key];
      }
    }, GAME_CONFIG.BLINK_INTERVAL);
  }, [actions]);

  // ── Tile click handler ─────────────────────────────────────────────────────
  const handleTileClick = useCallback((row, col, tileRect) => {
    if (phase !== 'playing') return;
    
    const tile = grid[row]?.[col];
    if (!tile || tile.blinking) return;

    let tileType = tile.type;
    let isSnake = false;

    if (pattern === 1) {
      isSnake = activeSnakes.some(s => s.r === row && s.c === col);
    } else if (pattern === 2) {
      tileType = getPattern2DynamicType(row, col, rows, cols, snakeTickRef.current);
      if (tileType === TILE_TYPES.RED) isSnake = true;
    }

    // 1. Red Snaks are ALWAYS dangerous, even if travelling over collected squares
    if (tileType === TILE_TYPES.RED || isSnake) {
      actions.hitRedStart(row, col);
      handleRedBlink(row, col);
      return;
    }

    // 2. Ignore clicks on already collected tiles if no snake is there
    if (tile.collected) return;

    // 3. Handle scoring points
    if (tileType === TILE_TYPES.BLUE && !isSnake) {
      actions.collectTileAct(row, col);

      if (gridContainerRef.current && tileRect) {
        const containerRect = gridContainerRef.current.getBoundingClientRect();
        const x = tileRect.left - containerRect.left + tileRect.width / 2;
        const y = tileRect.top  - containerRect.top  + tileRect.height / 2;
        setParticles(ps => [...ps, { id: Date.now() + Math.random(), x, y }]);
      }
    }
  }, [phase, grid, actions, handleRedBlink, activeSnakes, pattern, rows, cols]);

  const removeParticle = useCallback((id) => {
    setParticles(ps => ps.filter(p => p.id !== id));
  }, []);

  // ── Pattern switch ─────────────────────────────────────────────────────────
  const handlePatternSwitch = useCallback((id) => {
    if (phase !== 'playing') return;
    actions.switchPattern(id);
  }, [phase, actions]);

  const appStyle = {
    minHeight: '100vh',
    background: COLORS.BG,
    color: '#fff',
    fontFamily: "'Courier New', monospace",
    position: 'relative',
    overflow: 'hidden',
  };

  // ── Render: PLAYING / TRANSITIONING / GAME-OVER ───────────────────────────
  return (
    <div style={appStyle}>

      {/* Dynamic Cyber Void Master Background (Applies to all phases) */}
      <div style={{
        position: 'absolute', inset: -50, overflow: 'hidden', pointerEvents: 'none', zIndex: 0,
        backgroundImage: `
          linear-gradient(to right, rgba(255, 0, 0, 0.04) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(0, 0, 255, 0.04) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
        transform: 'perspective(600px) rotateX(75deg) translateY(-20vh) scale(3)',
        transformOrigin: 'top center',
        animation: 'matrixFly 12s linear infinite',
      }} />
      
      {/* Deep Space Vignette & Scanline Overlay */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0,
        background: 'radial-gradient(circle at center, transparent 20%, rgba(2,2,5,0.95) 100%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0,
        background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.15) 0px, rgba(0,0,0,0.15) 1px, transparent 1px, transparent 2px)',
        pointerEvents: 'none',
        opacity: 0.8,
      }} />

      <style>
        {`@keyframes matrixFly {
            0% { background-position: 0 0; }
            100% { background-position: 0 80px; }
        }
        @keyframes cyberGlitch {
            0%   { text-shadow: 2px 0 #ff0000, -2px 0 #0000ff; }
            20%  { text-shadow: -2px 0 #ff0000, 2px 0 #0000ff; }
            40%  { text-shadow: 2px 0 #ff0000, -2px 0 #0000ff; }
            60%  { text-shadow: -2px 0 #ff0000, 2px 0 #0000ff; }
            80%  { text-shadow: 2px 0 #ff0000, -2px 0 #0000ff; }
            100% { text-shadow: -2px 0 #ff0000, 2px 0 #0000ff; }
        }
        `}
      </style>

      {phase === 'setup' ? (
        <GridSetup onStart={actions.startGame} />
      ) : (
        <>
          {/* ── HUD ── */}
      <GameHUD
        lives={lives}
        timeRemaining={timeRemaining}
        score={score}
        combo={combo}
        pattern={pattern}
        blueRemaining={blueRemaining}
      />

      {/* ── Pattern toggle sub-bar ── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px 20px',
        background: 'rgba(4,4,12,0.6)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        position: 'relative',
        zIndex: 10,
        flexWrap: 'wrap',
        gap: 8,
      }}>
        <PatternToggle
          currentPattern={pattern}
          onSwitch={handlePatternSwitch}
          disabled={phase !== 'playing'}
        />
        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: 3 }}>
          {rows}×{cols} · {rows * cols} TILES · {blueRemaining} BLUE LEFT
        </span>
      </div>

      {/* ── Grid area ── */}
      <div
        ref={gridContainerRef}
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          justifyContent: 'center',
          padding: '16px 12px',
          overflowX: 'auto',
          overflowY: 'auto',
          maxHeight: 'calc(100vh - 120px)',
        }}
      >
        {/* Particle bursts — positioned relative to grid container */}
        {particles.map(p => (
          <ParticleBurst
            key={p.id}
            x={p.x}
            y={p.y}
            onDone={() => removeParticle(p.id)}
          />
        ))}

        <GameGrid
          grid={grid}
          phase={phase}
          onTileClick={handleTileClick}
          shaking={shaking}
          activeSnakes={activeSnakes}
          pattern={pattern}
          tick={snakeTick}
        />
      </div>

      {/* ── Pattern transition overlay ── */}
      <AnimatePresence>
        {phase === 'transitioning' && (
          <motion.div
            key="transition-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', inset: 0, zIndex: 500,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              background: 'rgba(4,4,12,0.80)',
              backdropFilter: 'blur(6px)',
              pointerEvents: 'none',
            }}
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1, opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 0.9, repeat: Infinity }}
              style={{
                fontFamily: "'Courier New', monospace",
                fontSize: 22,
                letterSpacing: 6,
                color: COLORS.RED,
                textShadow: `0 0 24px ${COLORS.RED}`,
                fontWeight: 900,
                marginBottom: 12,
              }}
            >
              PATTERN 02 INITIALIZING...
            </motion.div>
            <div style={{
              fontSize: 11,
              letterSpacing: 4,
              color: 'rgba(255,255,255,0.35)',
            }}>
              INFINITE LOOP LOADING
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Game over ── */}
      <AnimatePresence>
        {phase === 'gameOver' && (
          <GameOverScreen
            result={result}
            score={score}
            tilesCollected={tilesCollected}
            timeRemaining={timeRemaining}
            bestCombo={bestCombo}
            onRetry={actions.restart}
            onNewGame={actions.backToSetup}
          />
        )}
      </AnimatePresence>
        </>
      )}
    </div>
  );
}
