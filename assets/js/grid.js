// loot · the thief, drawn in cells: a vault door, a bandit mask across it. Every coin's thief comes from sha256(mint).
const OUT = "M0,-44 C40,-66 92,-78 140,-76 C176,-74 204,-66 224,-58 C236,-54 244,-50 252,-52 C244,-30 232,-4 214,18 C190,46 156,62 118,62 C80,62 46,46 24,24 C14,14 6,6 0,6 C-6,6 -14,14 -24,24 C-46,46 -80,62 -118,62 C-156,62 -190,46 -214,18 C-232,-4 -244,-30 -252,-52 C-244,-50 -236,-54 -224,-58 C-204,-66 -176,-74 -140,-76 C-92,-78 -40,-66 0,-44 Z";
const EYES = {
  sly: s => `M${s * 64},-2 C${s * 84},-26 ${s * 126},-32 ${s * 170},-20 C${s * 162},4 ${s * 128},18 ${s * 100},16 C${s * 82},14 ${s * 70},8 ${s * 64},-2 Z`,
  round: s => `M${s * 118},-30 C${s * 146},-30 ${s * 160},-14 ${s * 160},2 C${s * 160},20 ${s * 144},30 ${s * 118},30 C${s * 92},30 ${s * 76},20 ${s * 76},2 C${s * 76},-14 ${s * 90},-30 ${s * 118},-30 Z`,
  wide: s => `M${s * 62},-6 C${s * 82},-34 ${s * 152},-38 ${s * 172},-10 C${s * 162},18 ${s * 128},28 ${s * 102},24 C${s * 80},20 ${s * 66},8 ${s * 62},-6 Z`,
  narrow: s => `M${s * 68},2 C${s * 96},-14 ${s * 142},-16 ${s * 168},-4 C${s * 150},12 ${s * 96},16 ${s * 68},2 Z` };
export const PALETTES = {
  gold: ["#120e08", "#1b1509", "#251c0a", "#3c2c0d", "#664a13", "#9c7220", "#d39f37", "#ffd77a"],
  silver: ["#0d0e10", "#14161a", "#1c1f25", "#2d323b", "#4d5563", "#7f8a9c", "#bcc6d6", "#f2f6ff"],
  rose: ["#120a0a", "#1b0f0f", "#261415", "#3e1f21", "#673236", "#9c4f52", "#d98a7f", "#ffcab6"],
  jade: ["#08100d", "#0c1713", "#11201a", "#1b3328", "#2c5643", "#45876a", "#78c49e", "#c4f2d8"] };
const tc = document.createElement("canvas").getContext("2d");
const rng = s => () => (s = (s * 48271) % 2147483647) / 2147483647;
// traits from a hash: palette, eyes, pattern seed, mask width, tilt
export function traits(hex){ const b = i => parseInt(hex.slice(i * 2, i * 2 + 2), 16); const pal = ["gold", "gold", "gold", "silver", "rose", "jade"][b(0) % 6], eye = ["sly", "round", "wide", "narrow"][b(1) % 4];
  return { pal, eye, seed: 1 + (b(2) << 8 | b(3)), maskW: .84 + b(4) / 255 * .1, bolts: [16, 20, 24, 28][b(5) % 4], hex }; }
// build the cell list once
export function cells(o){ o = o || {}; const N = o.n || 48, q = rng(o.seed || 7), out = new Path2D(OUT), eL = new Path2D(EYES[o.eye || "sly"](-1)), eR = new Path2D(EYES[o.eye || "sly"](1)), msc = (N * (o.maskW || .9)) / 520, half = Math.ceil(N / 2);
  const R = []; for (let j = 0; j < N; j++) { R.push([]); for (let i = 0; i < half; i++) R[j].push(q()); } const rv = (i, j) => R[j][Math.min(half - 1, i < half ? half - 1 - i : i - (N - half))];
  const inP = (p, u, v) => tc.isPointInPath(p, u, v), near = (p, u, v, d) => [[d, 0], [-d, 0], [0, d], [0, -d], [d, d], [-d, -d], [d, -d], [-d, d]].some(([a, b]) => inP(p, u + a, v + b));
  const C = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const cx = (i + .5) / N * 2 - 1, cy = (j + .5) / N * 2 - 1, r = Math.hypot(cx, cy), a = Math.atan2(cy, cx), rr = rv(i, j), u = (i + .5 - N / 2) / msc, v = (j + .5 - N / 2) / msc, d = 1 / msc;
    if (inP(out, u, v)) { if (inP(eL, u, v) || inP(eR, u, v)) { C.push({ i, j, k: 0, t: "eye", r, a, rr }); continue; }
      const rim = near(eL, u, v, d) || near(eR, u, v, d), edge = [[d, 0], [-d, 0], [0, d], [0, -d]].some(([p, s]) => !inP(out, u + p, v + s));
      C.push({ i, j, k: rim ? (rr > .55 ? 7 : 6) : edge ? (rr > .5 ? 6 : 5) : (rr > .75 ? 5 : rr > .3 ? 4 : 3), t: rim ? "rim" : "mask", r, a, rr }); continue; }
    if (near(out, u, v, d * .9)) continue; if (r > 1 || (r > .93 && rr < .35)) continue;
    let k, t = "door"; if (r > .8) { t = "ring"; k = rr > .75 ? 3 : rr > .3 ? 2 : 1; } else if (r > .74) { k = rr > .6 ? 4 : 3; t = "rim2"; }
    else { const sp = Math.min(...[0, 1, 2].map(n => Math.abs(Math.sin(a - n * Math.PI / 3 - Math.PI / 6)))) < .06 && r > .14; k = r < .14 ? 4 : sp ? 3 : (rr > .9 ? 2 : rr > .45 ? 1 : 0); if (sp) t = "spoke"; }
    C.push({ i, j, k, t, r, a, rr }); }
  return { N, C, bolts: o.bolts || 24, pal: PALETTES[o.pal || "gold"] }; }
// draw a frame. s: { t seconds, build 0..1, spin radians, glow 0..1, fill 0..1 (how much of the mask is lit) }
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export function draw(x, G, X, Y, cell, s){ s = s || {}; const gap = cell < 4 ? cell * .14 : Math.max(1, cell * .14), P = G.pal.map(rgb), t = s.t || 0, build = s.build ?? 1, fill = s.fill ?? 1, glow = s.glow ?? 1;
  for (const c of G.C) { const appear = Math.min(1, Math.max(0, (build * 1.6 - (c.r * .9 + c.rr * .35)) * 3)); if (appear <= 0) continue;
    let k = c.k, a = 1;
    if (c.t === "eye") { if (glow <= 0) continue; let g = .45 + .25 * Math.sin(t * 2 + c.rr * 6); if (s.mx != null) { const side = c.i < G.N / 2 ? -1 : 1, ex = G.N / 2 + side * G.N * .21, look = ((s.mx - ex) * (c.i + .5 - ex) + (s.my - G.N / 2) * (c.j + .5 - G.N / 2)) / (G.N * G.N * .02); g = Math.min(1, Math.max(.15, g + look * .35)); } k = 7; a = glow * g * (1 - c.r * .6) * .6; }
    else if (c.t === "ring") { const bolt = c.r > .85 && c.r < .93 && Math.abs((((c.a + (s.spin || 0)) / (Math.PI * 2) * G.bolts) % 1 + 1) % 1 - .5) > .38; if (bolt) k = 4; }
    if (c.t === "mask" || c.t === "rim") { const lit = (c.i / G.N) <= fill + .02; if (!lit) k = Math.max(1, k - 3); }
    if (s.mx != null && c.t !== "eye") { const dd = Math.hypot(c.i + .5 - s.mx, c.j + .5 - s.my) / G.N; if (dd < .16) k = Math.min(7, k + (dd < .07 ? 2 : 1)); }
    const tw = .82 + .18 * Math.sin(t * (1.4 + c.rr * 2.2) + c.rr * 40); const [r, g, b] = P[k]; x.fillStyle = `rgba(${r},${g},${b},${(a * appear * (c.t === "eye" ? 1 : tw)).toFixed(3)})`;
    x.fillRect(X + c.i * cell + gap / 2, Y + c.j * cell + gap / 2, cell - gap, cell - gap); } }
// a canvas that keeps one thief alive
export function live(cv, G, o){ o = o || {}; const x = cv.getContext("2d"), st = Object.assign({ build: o.build ?? 1, spin: 0, glow: 1, fill: 1 }, o.state || {}); let tg = Object.assign({}, st), raf, t0 = performance.now(), vis = true;
  const fit = () => { const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }; fit(); addEventListener("resize", fit);
  const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; }); io.observe(cv); let pm = null;
  if (o.hover && matchMedia("(pointer:fine)").matches) { addEventListener("pointermove", e => { const b = cv.getBoundingClientRect(), cell = Math.min(b.width, b.height) / G.N, ox = (b.width - cell * G.N) / 2, oy = (b.height - cell * G.N) / 2; pm = [(e.clientX - b.left - ox) / cell, (e.clientY - b.top - oy) / cell]; }, { passive: true }); }
  const f = now => { raf = requestAnimationFrame(f); if (!vis) return; const t = (now - t0) / 1000, k = .06; for (const n in tg) st[n] += (tg[n] - st[n]) * k; if (o.spin) st.spin += o.spin / 60;
    const w = cv.clientWidth, h = cv.clientHeight, cell = Math.min(w, h) / G.N; x.clearRect(0, 0, w, h); draw(x, G, (w - cell * G.N) / 2, (h - cell * G.N) / 2, cell, Object.assign({}, st, { t }, pm ? { mx: pm[0], my: pm[1] } : {})); };
  raf = requestAnimationFrame(f);
  return { set(p){ Object.assign(tg, p); }, now(p){ Object.assign(st, p); Object.assign(tg, p); }, get G(){ return G; }, swap(n){ G = n; } }; }
