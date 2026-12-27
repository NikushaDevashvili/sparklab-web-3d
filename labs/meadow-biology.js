// Plants in numbers.
export const DAYCM = 2.5; // cm a bean shoot grows in a day, in the box
export const BOX = { x0: -2.55, x1: 2.55, y0: 0, y1: 5.0, shelves: [[-2.55, .55, 1.75], [-.55, 2.55, 3.25]] }; // walls with one gap each
export const WINDOW = { left: [-2.75, 2.5], right: [2.75, 2.5], top: [-1.2, 5.6] };
export function grow(p, a, dt, win) { // one step of the tip: it turns slowly towards the light and slides along walls. p [x, y], a = direction (0 = up)
  const want = Math.atan2(win[0] - p[0], Math.max(.25, win[1] - p[1])), lim = Math.max(-1.35, Math.min(1.35, want)); a += (lim - a) * Math.min(1, dt * 1.5); const v = .62, nx = p[0] + Math.sin(a) * v * dt, ny = p[1] + Math.cos(a) * v * dt; let x = Math.max(BOX.x0 + .16, Math.min(BOX.x1 - .16, nx)), y = ny, hit = x !== nx; for (const [s0, s1, h] of BOX.shelves) if (p[1] < h - .1 && y >= h - .16 && x > s0 - .1 && x < s1 + .1) { y = h - .16; hit = true; } if (y > BOX.y1 - .12 && Math.abs(x - WINDOW.top[0]) > .55) { y = BOX.y1 - .12; hit = true; } const len = Math.hypot(x - p[0], y - p[1]); return { p: [x, y], a, len, hit, out: y > BOX.y1 }; }
export const CLIMB = { sun: 1, shade: .42, bag: .08 }; // how fast coloured water climbs: sun and wind, shade, under a plastic bag
export const KINDS = [['Daisy', '#ffffff', '#ffc21a'], ['Cornflower', '#4a6cf0', '#2a2f8a'], ['Wild rose', '#ff7fb0', '#ffe27a']];
export const LOAD = 3; // visits until all pollen of one flower is rubbed off again
