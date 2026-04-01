import React, { useMemo, useCallback } from 'react';
import GridTile from './GridTile.jsx';
import { TILE_TYPES } from '../../utils/constants.js';
import { getPattern2DynamicType } from '../../engine/PatternEngine.js';

/**
 * GameGrid — maps 2D array → GridTile components.
 * Props: { grid, phase, onTileClick(row, col, rect), shaking, activeSnakes, pattern, tick }
 *
 * tileSize computed via useMemo (only when rows/cols/viewport changes).
 * Grid is scrollable when larger than viewport.
 */
export default function GameGrid({ grid, phase, onTileClick, shaking, activeSnakes = [], pattern = 1, tick = 0 }) {
  const cols = grid[0]?.length ?? 0;
  const rows = grid.length ?? 0;

  const tileSize = useMemo(() => {
    if (!cols || !rows) return 28;
    
    // Get the container dimensions instead of window dimensions
    // This is more reliable for responsive design
    const containerWidth = window.innerWidth * 0.95; // 95% of viewport width
    const containerHeight = window.innerHeight * 0.65; // 65% of viewport height (accounts for HUD)
    
    // Calculate tile size based on container dimensions
    const byWidth  = Math.floor((containerWidth - 40) / cols); // Subtract padding
    const byHeight = Math.floor((containerHeight - 40) / rows); // Subtract padding
    
    // Ensure tiles are not too small or too large
    const minTileSize = 16;
    const maxTileSize = 44;
    
    let calculatedSize = Math.min(byWidth, byHeight);
    calculatedSize = Math.max(calculatedSize, minTileSize);
    calculatedSize = Math.min(calculatedSize, maxTileSize);
    
    return calculatedSize;
  }, [cols, rows]);

  // Stable per-cell click handler factory
  const makeClickHandler = useCallback((row, col) => (rect) => {
    onTileClick(row, col, rect);
  }, [onTileClick]);

  return (
    <div style={{
      overflowX: 'auto',
      overflowY: 'auto',
      maxHeight: '72vh',
      paddingBottom: 8,
    }}>
      <div
        className={shaking ? 'grid-shake' : ''}
        style={{
          display: 'inline-grid',
          gridTemplateColumns: `repeat(${cols}, ${tileSize}px)`,
          gap: 0,
          background: 'rgba(255,255,255,0.025)',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 0 60px rgba(59,130,246,0.10), inset 0 0 30px rgba(0,0,0,0.4)',
          borderRadius: 6,
          padding: 4,
        }}
      >
        {grid.map((row, rIdx) =>
          row.map((tile, cIdx) => {
            let displayTile = { ...tile };
            
            if (pattern === 1) {
              const isSnake = activeSnakes.some(s => s.r === rIdx && s.c === cIdx);
              if (isSnake) {
                displayTile.type = TILE_TYPES.RED;
                displayTile.collected = false; // Override visual collected state
              }
            } else if (pattern === 2) {
              displayTile.type = getPattern2DynamicType(rIdx, cIdx, rows, cols, tick);
              if (displayTile.type === TILE_TYPES.RED) {
                displayTile.collected = false; // Override visual collected state
              }
            }
            
            return (
              <GridTile
                key={`${rIdx}-${cIdx}`}
                tile={displayTile}
                tileSize={tileSize}
                rowIndex={rIdx}
                phase={phase}
                onClick={makeClickHandler(rIdx, cIdx)}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
