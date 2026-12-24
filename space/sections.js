// A wreck cut into sections: every part that was fitted on the ship and both halves of its hull are pieces of their own, so that the mining beam can cut them off one by one (game/salvage.js). The reactor is taken out of the middle of the rear half.
// It reads the same drawing as the picture of the wreck, so nothing about how a wreck looks is different until it is cut

const LEAST = 30, CORE = 0.2;   // sections with fewer pixels belong to what they hang on, how large the reactor is against the hull
const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const KIND = part => /wing/.test(part) ? 'wing' : /engine/.test(part) ? 'engine' : /gun|rocket/.test(part) ? 'gun' : 'gear';

// The ship as flat colours, the red of a pixel is the number of its section. pieces, x, y = from compose() of the engine, picture(part) = its drawing with an edge of 1 px
export function labels({ pieces, x: dx, y: dy, canvas }, pictureOf) {
  const all = canvasOf(canvas.width, canvas.height), g = all.getContext('2d', { willReadFrequently: true }), list = [];
  for (const { part, x, y, flip, path } of pieces) {
    const img = pictureOf(part), e = (img.width - part.w) / 2, flat = canvasOf(img.width, img.height), q = flat.getContext('2d'), n = list.push({ path, part: part.id, kind: path ? KIND(part.part) : 'hull' });
    q.drawImage(img, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = `rgb(${n * 8},0,0)`; q.fillRect(0, 0, img.width, img.height);
    g.setTransform(flip ? -1 : 1, 0, 0, 1, x + dx + (flip ? part.w : 0), y + dy);
    g.drawImage(flat, -e, -e);
  }
  return { canvas: all, list };
}

// picture = the finished wreck, marks = the same with labels, its blue says which half it is.
// Returns { rest: a canvas with the scraps that belong to nothing, sections: [{ id, kind: 'gun' | 'wing' | 'engine' | 'gear' | 'hull' | 'core', part, path, half, canvas, x, y: its middle from that of the picture, r, seam: [[x, y]] pixels where it holds to others, area: its pixels }] }
export function sectionsOf(picture, marks, list) {
  const { width: w, height: h } = picture, read = c => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, d = read(picture), m = read(marks), of = new Int16Array(w * h).fill(-1), keys = new Map(), all = [];
  const add = (key, more) => { if (!keys.has(key)) { keys.set(key, all.length); all.push({ id: key, px: [], ...more }); } return keys.get(key); };
  for (let i = 0; i < w * h; i++) {
    if (!d[i * 4 + 3]) continue;
    const l = list[Math.round(m[i * 4] / 8) - 1], half = m[i * 4 + 2] > 100 ? 1 : 0;
    if (!m[i * 4 + 3] || !l) continue;   // a loose scrap
    of[i] = l.path ? add(l.path, { kind: l.kind, part: l.part, path: l.path, half }) : add('hull-' + half, { kind: 'hull', part: l.part, path: '', half });
    all[of[i]].px.push(i);
  }
  // The reactor
  const rear = all[keys.get('hull-1')];
  if (rear) {
    const mx = rear.px.reduce((s, i) => s + i % w, 0) / rear.px.length, my = rear.px.reduce((s, i) => s + Math.floor(i / w), 0) / rear.px.length, r = Math.max(4, Math.sqrt(rear.px.length) * CORE * 1.4), core = add('core', { kind: 'core', part: '', path: '', half: 1 });
    rear.px = rear.px.filter(i => { if (Math.hypot(i % w - mx, Math.floor(i / w) - my) > r) return true; of[i] = core; all[core].px.push(i); return false; });
  }
  // Tiny ones join what they hang on
  all.forEach((s, n) => {
    if (s.px.length >= LEAST || s.kind === 'hull') return;
    const up = s.path.includes('/') ? s.path.slice(0, s.path.lastIndexOf('/')) : null, to = keys.get(up) ?? keys.get('hull-' + s.half) ?? -1;
    for (const i of s.px) of[i] = to;
    if (to >= 0) all[to].px.push(...s.px);
    s.px = [];
  });
  // Loose scraps around it stay where they are
  const rest = canvasOf(w, h), q = rest.getContext('2d'), scraps = q.createImageData(w, h);
  for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] && of[i] < 0) for (let k = 0; k < 4; k++) scraps.data[i * 4 + k] = d[i * 4 + k];
  q.putImageData(scraps, 0, 0);
  const sections = all.flatMap((s, n) => {
    if (!s.px.length) return [];
    const xs = s.px.map(i => i % w), ys = s.px.map(i => Math.floor(i / w)), l = Math.min(...xs) - 1, t = Math.min(...ys) - 1, cw = Math.max(...xs) - l + 2, ch = Math.max(...ys) - t + 2, canvas = canvasOf(cw, ch), g = canvas.getContext('2d', { willReadFrequently: true }), img = g.createImageData(cw, ch), seam = [];
    for (const i of s.px) {
      const x = i % w, y = Math.floor(i / w), j = ((y - t) * cw + x - l) * 4;
      for (let k = 0; k < 4; k++) img.data[j + k] = d[i * 4 + k];
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => { const o = of[(y + v) * w + x + u]; return o >= 0 && o !== n; })) seam.push([x - w / 2 + 0.5, y - h / 2 + 0.5]);
    }
    g.putImageData(img, 0, 0);
    const x = l + cw / 2 - w / 2, y = t + ch / 2 - h / 2;
    seam.sort((a, b) => Math.atan2(a[1] - y, a[0] - x) - Math.atan2(b[1] - y, b[0] - x));
    return [{ id: s.id, kind: s.kind, part: s.part, path: s.path, half: s.half, canvas, x, y, r: Math.max(4, Math.sqrt(s.px.length / Math.PI)), seam, area: s.px.length }];
  });
  return { sections, rest };
}
