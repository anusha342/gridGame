// Pure JS — ZERO React imports
import { TILE_TYPES } from '../utils/constants.js';
import { generateFigureCoordinates } from '../utils/figureShape.js';

export function generatePattern(rows, cols, patternId) {
  const figure = generateFigureCoordinates(rows, cols);
  const grid = [];
  let cellNumber = 1;

  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      const inFigure = figure.has(`${r},${c}`);
      let type;

      if (patternId === 1) {
        // PATTERN 1 — "Green Frame with Center Core and Outer Blue"
        const midR = Math.floor(rows / 2);
        const midC = Math.floor(cols / 2);

        const isOuterTopBottom = (r === 0 || r === rows - 1);
        const isOuterLeftRight = (c === 0 || c === cols - 1);

        const isGreenFrameTopBottom = (r === 1 || r === rows - 2) && (c > 0 && c < cols - 1);
        const isGreenFrameLeftRight = (c === 1 || c === cols - 2) && (r > 0 && r < rows - 1);

        const isCenterRed = (r === midR || r === midR - 1) && (c === midC || c === midC - 1);
        const isCenterGreen = (r >= midR - 2 && r <= midR + 1) && (c >= midC - 2 && c <= midC + 1) && !isCenterRed;

        if (isOuterTopBottom) {
          type = TILE_TYPES.BLUE;
        } else if (isOuterLeftRight) {
          type = TILE_TYPES.BLACK; // Outer snake visits here
        } else if (isGreenFrameTopBottom || isGreenFrameLeftRight) {
          type = TILE_TYPES.GREEN;
        } else if (isCenterRed) {
          type = TILE_TYPES.RED;
        } else if (isCenterGreen) {
          type = TILE_TYPES.GREEN;
        } else {
          // Inner track points for blue collection
          // Left track (c === 2) on even rows, Right track (c === cols - 3) on odd rows
          if (c === 2 && r % 2 === 0) {
            type = TILE_TYPES.BLUE;
          } else if (c === cols - 3 && r % 2 !== 0) {
            type = TILE_TYPES.BLUE;
          } else {
            type = TILE_TYPES.BLACK;
          }
        }
      } else {
        // PATTERN 2 — "Infinite Loop" (DNA Helix) - Base state (tick = 0)
        type = getPattern2DynamicType(r, c, rows, cols, 0);
      }

      row.push({ type, collected: false, blinking: false, number: cellNumber });
      cellNumber++;
    }
    grid.push(row);
  }

  return grid;
}

/**
 * Helper to compute the dynamic type of Pattern 2 cells based on animation tick and grid width
 */
export function getPattern2DynamicType(r, c, rows, cols, tick) {
  if (r === rows - 1) return TILE_TYPES.GREEN;
  
  const half = Math.floor(cols / 2);
  const isEvenCols = cols % 2 === 0;
  
  // Highest index for the left side of the shape
  const C1 = isEvenCols ? half - 1 : half;
  
  // Generate infinite looping red shape based dynamically on width
  // Mapped geometrically to match Image 3's structure: [4, 4, 3, 2, 1, 0, 1, 2, 3] for 10 cols
  const redShape = [];
  if (isEvenCols) redShape.push(C1); 
  for (let i = C1; i >= 0; i--) redShape.push(i);
  for (let i = 1; i < C1; i++) redShape.push(i);
  
  const period = redShape.length;
  
  // Shifting modulo calculations vertically
  const shift = tick % period;
  const rMod = (r - shift + period * 100) % period;
  
  const redLeft = redShape[rMod];
  const redRight = cols - 1 - redLeft;
  
  // Blue chevron overlay specific to Image 3's aesthetic
  // Blue tiles are static and only appear in minimal numbers hugging the outer edges
  const maxBlueStep = Math.floor(C1 / 2);
  const bluePeriod = period * 2;
  const rBMod = (r + bluePeriod * 100) % bluePeriod;
  
  let blueLeft = -1;
  if (rBMod % 2 === 0) {
    const step = rBMod / 2;
    if (step <= maxBlueStep) {
      blueLeft = step;
    } else {
      const revStep = (bluePeriod - rBMod) / 2;
      if (revStep <= maxBlueStep && revStep > 0) {
        blueLeft = revStep;
      }
    }
  }
  
  const blueRight = cols - 1 - blueLeft;

  if (c === redLeft || c === redRight) {
    return TILE_TYPES.RED;
  } else if (blueLeft !== -1 && (c === blueLeft || c === blueRight)) {
    return TILE_TYPES.BLUE;
  }
  return TILE_TYPES.BLACK;
}
