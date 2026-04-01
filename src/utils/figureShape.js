export function generateFigureCoordinates(rows, cols) {
  const coords = new Set();
  const cx = cols / 2;

  const headTop    = Math.floor(rows * 0.05);
  const headBottom = Math.floor(rows * 0.20);
  const headLeft   = Math.floor(cx - cols * 0.15);
  const headRight  = Math.floor(cx + cols * 0.15);

  const bodyTop    = Math.floor(rows * 0.20);
  const bodyBottom = Math.floor(rows * 0.55);
  const bodyLeft   = Math.floor(cx - cols * 0.12);
  const bodyRight  = Math.floor(cx + cols * 0.12);

  const armTop    = Math.floor(rows * 0.22);
  const armBottom = Math.floor(rows * 0.45);
  const lArmLeft  = Math.floor(cx - cols * 0.45);
  const lArmRight = Math.floor(cx - cols * 0.12);
  const rArmLeft  = Math.floor(cx + cols * 0.12);
  const rArmRight = Math.floor(cx + cols * 0.45);

  const legTop   = Math.floor(rows * 0.55);
  const legBottom = Math.floor(rows * 0.90);
  const lLegLeft  = Math.floor(cx - cols * 0.20);
  const lLegRight = Math.floor(cx - cols * 0.04);
  const rLegLeft  = Math.floor(cx + cols * 0.04);
  const rLegRight = Math.floor(cx + cols * 0.20);

  const fill = (rMin, rMax, cMin, cMax) => {
    for (let r = rMin; r < rMax; r++)
      for (let c = Math.max(0, cMin); c < Math.min(cols, cMax); c++)
        coords.add(`${r},${c}`);
  };

  fill(headTop,  headBottom, headLeft,  headRight);
  fill(bodyTop,  bodyBottom, bodyLeft,  bodyRight);
  fill(armTop,   armBottom,  lArmLeft,  lArmRight);
  fill(armTop,   armBottom,  rArmLeft,  rArmRight);
  fill(legTop,   legBottom,  lLegLeft,  lLegRight);
  fill(legTop,   legBottom,  rLegLeft,  rLegRight);

  return coords;
}
