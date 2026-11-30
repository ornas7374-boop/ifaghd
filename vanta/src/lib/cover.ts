/** Maps image-space pixels to element-space pixels for an object-fit: cover image. */
export function coverMap(boxW: number, boxH: number, imgW: number, imgH: number, focusX = 0.5, focusY = 0.5) {
  const s = Math.max(boxW / imgW, boxH / imgH);
  const w = imgW * s, h = imgH * s;
  const ox = (boxW - w) * focusX, oy = (boxH - h) * focusY;
  return { s, ox, oy, w, h, pt: (x: number, y: number) => [ox + x * s, oy + y * s] as [number, number] };
}

/** CSS matrix3d that maps a w×h element onto an arbitrary quad (TL, TR, BR, BL). */
export function quadMatrix(w: number, h: number, q: [number, number][]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  // square → quad projective transform (Heckbert)
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const hh = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0;
  const d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0;
  // scale from element px to unit square
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.map((v) => +v.toFixed(8)).join(',')})`;
}
