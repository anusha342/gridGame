// Pure helper functions — zero side effects

export const countBlue = (grid) =>
  grid.flat().filter(t => t.type === 'blue' && !t.collected).length;

export const isWin = (grid) => countBlue(grid) === 0;

export const cloneGrid = (grid) =>
  grid.map(row => row.map(cell => ({ ...cell })));

export const setBlinking = (grid, row, col, val) => {
  const next = cloneGrid(grid);
  next[row][col].blinking = val;
  return next;
};

export const collectTile = (grid, row, col) => {
  const next = cloneGrid(grid);
  next[row][col].collected = true;
  return next;
};

export const getTileColor = (tile, COLORS) => {
  if (tile.collected) return 'transparent';
  if (tile.blinking)  return '#ffffff';
  switch (tile.type) {
    case 'blue':  return COLORS.BLUE;
    case 'red':   return COLORS.RED;
    case 'green': return COLORS.GREEN;
    case 'black': return COLORS.BLACK_TILE;
    default:      return COLORS.BLACK_TILE;
  }
};
