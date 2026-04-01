import { useReducer, useCallback } from 'react';
import { GAME_CONFIG, TILE_TYPES } from '../utils/constants.js';
import { generatePattern } from '../engine/PatternEngine.js';
import { collectTile, cloneGrid, countBlue } from '../utils/tileUtils.js';

const initialState = {
  phase: 'setup',
  grid: [],
  lives: GAME_CONFIG.STARTING_LIVES,
  score: 0,
  pattern: 1,
  rows: GAME_CONFIG.DEFAULT_ROWS,
  cols: GAME_CONFIG.DEFAULT_COLS,
  result: null,
  combo: 0,
  bestCombo: 0,
  lastCollectTime: null,
  shaking: false,
  blueRemaining: 0,
  timeRemaining: GAME_CONFIG.TIMER_SECONDS,
  tilesCollected: 0,
};

function reducer(state, action) {
  switch (action.type) {

    case 'START_GAME': {
      const { rows, cols } = action.payload;
      const grid = generatePattern(rows, cols, 1);
      return {
        ...initialState,
        phase: 'playing',
        grid,
        rows,
        cols,
        pattern: 1,
        lives: GAME_CONFIG.STARTING_LIVES,
        blueRemaining: countBlue(grid),
        timeRemaining: GAME_CONFIG.TIMER_SECONDS,
      };
    }

    case 'COLLECT_TILE': {
      const { row, col } = action.payload;
      const tile = state.grid[row][col];
      // tile type check is delegated to GridGame since some patterns animate dynamically
      if (tile.collected || tile.blinking) return state;

      const now = Date.now();
      const withinWindow = state.lastCollectTime && (now - state.lastCollectTime) < GAME_CONFIG.COMBO_WINDOW_MS;
      const newCombo = withinWindow ? Math.min(state.combo + 1, GAME_CONFIG.MAX_COMBO) : 1;
      const points  = GAME_CONFIG.POINTS_PER_BLUE * newCombo;
      const newScore = state.score + points;
      const newBest  = Math.max(state.bestCombo, newCombo);
      const newGrid  = collectTile(state.grid, row, col);
      const newBlue  = state.blueRemaining - 1;
      const newCollected = state.tilesCollected + 1;

      if (newBlue === 0) {
        if (state.pattern === 1) {
          // Transition to pattern 2
          return {
            ...state,
            grid: newGrid,
            score: newScore,
            combo: newCombo,
            bestCombo: newBest,
            lastCollectTime: now,
            blueRemaining: newBlue,
            tilesCollected: newCollected,
            phase: 'transitioning',
            pattern: 2,
            timeRemaining: GAME_CONFIG.TIMER_SECONDS,
          };
        } else {
          // Win on pattern 2
          return {
            ...state,
            grid: newGrid,
            score: newScore,
            combo: newCombo,
            bestCombo: newBest,
            lastCollectTime: now,
            blueRemaining: 0,
            tilesCollected: newCollected,
            phase: 'gameOver',
            result: 'win',
          };
        }
      }

      return {
        ...state,
        grid: newGrid,
        score: newScore,
        combo: newCombo,
        bestCombo: newBest,
        lastCollectTime: now,
        blueRemaining: newBlue,
        tilesCollected: newCollected,
      };
    }

    case 'HIT_RED_START': {
      const { row, col } = action.payload;
      const newGrid = cloneGrid(state.grid);
      newGrid[row][col].blinking = true;
      const newLives = state.lives - 1;
      if (newLives <= 0) {
        return {
          ...state,
          grid: newGrid,
          lives: 0,
          shaking: true,
          phase: 'gameOver',
          result: 'lose',
          combo: 0,
        };
      }
      return {
        ...state,
        grid: newGrid,
        lives: newLives,
        shaking: true,
        combo: 0,
      };
    }

    case 'HIT_RED_BLINK_TICK': {
      const { row, col } = action.payload;
      if (state.grid[row]?.[col] === undefined) return state;
      const newGrid = cloneGrid(state.grid);
      newGrid[row][col].blinking = !newGrid[row][col].blinking;
      return { ...state, grid: newGrid };
    }

    case 'HIT_RED_END': {
      const { row, col } = action.payload;
      if (state.grid[row]?.[col] === undefined) return state;
      const newGrid = cloneGrid(state.grid);
      newGrid[row][col].blinking = false;
      return { ...state, grid: newGrid, shaking: false };
    }

    case 'STOP_SHAKING':
      return { ...state, shaking: false };

    case 'TIME_UPDATE':
      return { ...state, timeRemaining: action.payload.time };

    case 'TIME_UP':
      return { ...state, phase: 'gameOver', result: 'lose', timeRemaining: 0 };

    case 'SWITCH_PATTERN': {
      const id = action.payload.id;
      const grid = generatePattern(state.rows, state.cols, id);
      return {
        ...state,
        grid,
        pattern: id,
        phase: 'transitioning',
        blueRemaining: countBlue(grid),
        timeRemaining: GAME_CONFIG.TIMER_SECONDS,
        combo: 0,
      };
    }

    case 'PATTERN_READY': {
      const grid = generatePattern(state.rows, state.cols, state.pattern);
      return {
        ...state,
        grid,
        phase: 'playing',
        blueRemaining: countBlue(grid),
        timeRemaining: GAME_CONFIG.TIMER_SECONDS,
      };
    }

    case 'RESTART': {
      const grid = generatePattern(state.rows, state.cols, 1);
      return {
        ...initialState,
        phase: 'playing',
        grid,
        rows: state.rows,
        cols: state.cols,
        pattern: 1,
        lives: GAME_CONFIG.STARTING_LIVES,
        blueRemaining: countBlue(grid),
        timeRemaining: GAME_CONFIG.TIMER_SECONDS,
      };
    }

    case 'BACK_TO_SETUP':
      return { ...initialState };

    default:
      return state;
  }
}

export function useGameState() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const startGame       = useCallback((rows, cols) => dispatch({ type: 'START_GAME', payload: { rows, cols } }), []);
  const collectTileAct  = useCallback((row, col)   => dispatch({ type: 'COLLECT_TILE', payload: { row, col } }), []);
  const hitRedStart     = useCallback((row, col)   => dispatch({ type: 'HIT_RED_START', payload: { row, col } }), []);
  const hitRedBlinkTick = useCallback((row, col)   => dispatch({ type: 'HIT_RED_BLINK_TICK', payload: { row, col } }), []);
  const hitRedEnd       = useCallback((row, col)   => dispatch({ type: 'HIT_RED_END', payload: { row, col } }), []);
  const stopShaking     = useCallback(()           => dispatch({ type: 'STOP_SHAKING' }), []);
  const timeUpdate      = useCallback((time)       => dispatch({ type: 'TIME_UPDATE', payload: { time } }), []);
  const timeUp          = useCallback(()           => dispatch({ type: 'TIME_UP' }), []);
  const switchPattern   = useCallback((id)         => dispatch({ type: 'SWITCH_PATTERN', payload: { id } }), []);
  const patternReady    = useCallback(()           => dispatch({ type: 'PATTERN_READY' }), []);
  const restart         = useCallback(()           => dispatch({ type: 'RESTART' }), []);
  const backToSetup     = useCallback(()           => dispatch({ type: 'BACK_TO_SETUP' }), []);

  return {
    state,
    actions: {
      startGame, collectTileAct, hitRedStart, hitRedBlinkTick,
      hitRedEnd, stopShaking, timeUpdate, timeUp, switchPattern,
      patternReady, restart, backToSetup,
    },
  };
}
