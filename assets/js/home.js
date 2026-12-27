// loot · home: the hero thief, your thief from a mint, the heist story, the odds, the roll, tonight
import { $, $$, set, fmt, api, tick, toast, sha256, latest, beacon, roundAt, timeOf, heistAt, roundFor, term } from "./core.js?v=1";
import { cells, live, traits, draw as drawG } from "./grid.js?v=1";
import { roll } from "./heist.js?v=1";
import { shell, hms } from "./shell.js?v=1";
shell();
const intro = document.documentElement.classList.contains("i");
const H = live($("#hero"), cells({ n: 48, maskW: .9 }), { build: 0, spin: .12, hover: true });
// intro: the thief builds itself in the dark, two lines, then the page
if (intro) { const I = $("#intro"); I.hidden = false; const IC = live($("#ic"), cells({ n: 48, maskW: .9 }), { build: 0, spin: .12 }); requestAnimationFrame(() => IC.set({ build: 1 })); const L = $$("#intro .il span"); let done = false;
  setTimeout(() => L[0].classList.add("on"), 700); setTimeout(() => L[1].classList.add("on"), 1300);
  const end = () => { if (done) return; done = true; try { sessionStorage.setItem("loot:intro", "1"); } catch (e) {} I.classList.add("out"); document.documentElement.classList.remove("i"); H.set({ build: 1 }); setTimeout(() => I.remove(), 1200); };
  setTimeout(end, 3400); $("#skip").addEventListener("click", end); addEventListener("keydown", e => { if (e.key === "Escape" || e.key === "Enter") end(); }); }
else setTimeout(() => H.set({ build: 1 }), 120);
// live numbers
let lastB = null;
const beat = async () => { try { const b = await latest(); if (!lastB || b.round !== lastB.round) { lastB = b; set("c3", fmt.num(b.round)); const d = $("#nd"); d.classList.remove("p"); void d.offsetWidth; d.classList.add("p"); } } catch (e) { set("c3", "—"); } };
beat(); setInterval(beat, 3000);
const sec = () => { const h = heistAt(), left = h - Date.now(), [a, b, c] = hms(left).split(":"); set("c1", hms(left)); set("c2", fmt.num(roundFor(h))); set("tr", fmt.num(roundFor(h))); const el = $("#tc2"), str = a + ":" + b + ":" + c; if (!el.children.length) el.innerHTML = [...str].map(ch => ch === ":" ? "<span>:</span>" : '<i class="d"></i>').join("");
  const ds = el.querySelectorAll(".d"), digits = str.replace(/:/g, ""); ds.forEach((d, n) => { if (d.textContent !== digits[n]) { d.textContent = digits[n]; d.classList.remove("tk"); void d.offsetWidth; d.classList.add("tk"); } }); };
sec(); setInterval(sec, 1000);
const sol = async () => { try { const j = await api("sol"); tick($("#c4"), j.price, v => fmt.usd(v)); window.__sol = j.price; odds(); } catch (e) { set("c4", "—"); } }; sol(); setInterval(sol, 30000);
// 01: a thief from a mint
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const T = live($("#tc"), cells({ n: 44 }), { spin: .1 });
const draw = async m => { m = m.trim(); if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(m)) { toast("that isn't a Solana address"); return; } const h = await sha256(m), tr = traits(h);
  T.swap(cells({ n: 44, pal: tr.pal, eye: tr.eye, seed: tr.seed, maskW: tr.maskW, bolts: tr.bolts })); T.now({ build: 0 }); T.set({ build: 1 });
  set("t1", tr.pal); set("t2", tr.eye); set("t3", "#" + tr.seed); set("t4", tr.bolts); $("#th").innerHTML = "sha256 · <b>" + h.slice(0, 12) + "</b>" + h.slice(12); term.print("<b>thief</b> " + m.slice(0, 6) + "… · " + tr.pal + " · " + tr.eye + " eyes"); };
$("#mgo").addEventListener("click", () => draw($("#mint").value)); $("#mint").addEventListener("keydown", e => { if (e.key === "Enter") draw($("#mint").value); });
$("#mrand").addEventListener("click", () => { $("#mint").value = "";  const b = crypto.getRandomValues(new Uint8Array(32)); let x = 0n, s = ""; for (const v of b) x = x * 256n + BigInt(v); while (x > 0n) { s = B58[Number(x % 58n)] + s; x /= 58n; } $("#mint").value = s; draw(s); });
// the crew: twelve thieves from twelve random addresses, one canvas
const LU = $("#lineup"), lx = LU.getContext("2d"), crew = []; const randAddr = () => { const b = crypto.getRandomValues(new Uint8Array(32)); let x = 0n, s = ""; for (const v of b) x = x * 256n + BigInt(v); while (x > 0n) { s = B58[Number(x % 58n)] + s; x /= 58n; } return s; };
(async () => { for (let i = 0; i < 12; i++) { const a = randAddr(), h = await sha256(a), tr = traits(h); crew.push({ a, G: cells({ n: 24, pal: tr.pal, eye: tr.eye, seed: tr.seed, maskW: tr.maskW, bolts: tr.bolts }), b: 0, d: i * .08 }); } })();
let luVis = false; new IntersectionObserver(e => { luVis = e[0].isIntersecting; }).observe(LU); let luHover = -1, luT0 = null;
const luGeo = () => { const w = LU.clientWidth, h = LU.clientHeight, cols = w > 700 ? 6 : 4, rows = 12 / cols, sz = Math.min(w / cols, h / rows) * .9; return { w, h, cols, rows, sz, gx: w / cols, gy: h / rows }; };
LU.addEventListener("pointermove", e => { const g = luGeo(), b = LU.getBoundingClientRect(); luHover = Math.floor((e.clientX - b.left) / g.gx) + Math.floor((e.clientY - b.top) / g.gy) * g.cols; });
LU.addEventListener("pointerleave", () => luHover = -1);
LU.addEventListener("click", () => { const c = crew[luHover]; if (c) { $("#mint").value = c.a; draw(c.a); $("#tc").scrollIntoView({ behavior: "smooth", block: "center" }); } });
const luLoop = now => { requestAnimationFrame(luLoop); if (!luVis || !crew.length) return; if (luT0 == null) luT0 = now; const dpr = Math.min(2, devicePixelRatio || 1), g = luGeo(); if (LU.width !== g.w * dpr) { LU.width = g.w * dpr; LU.height = g.h * dpr; } lx.setTransform(dpr, 0, 0, dpr, 0, 0); lx.clearRect(0, 0, g.w, g.h);
  const t = (now - luT0) / 1000; crew.forEach((c, i) => { c.b += (Math.min(1, Math.max(0, (t - c.d) * .9)) - c.b) * .08; const cx = (i % g.cols) * g.gx + (g.gx - g.sz) / 2, cy = Math.floor(i / g.cols) * g.gy + (g.gy - g.sz) / 2, s = luHover === i ? 1.08 : 1, sz = g.sz * s, cell = sz / c.G.N;
    drawG(lx, c.G, cx - (sz - g.sz) / 2, cy - (sz - g.sz) / 2, cell, { t: t + i, build: c.b, spin: t * .1, glow: luHover === i ? 1 : .7 }); }); };
requestAnimationFrame(luLoop);
// 02: the story drives a second thief
const S = live($("#sc"), cells({ n: 44 }), { spin: .12, state: { fill: 0 } }), caps = ["fill the bag", "doors lock", "drand rolls", "loot buys back"];
setTimeout(() => $("#mrand").click(), 50);
const steps = $$(".steps .st"); const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const k = +e.target.dataset.k; steps.forEach(s => s.classList.toggle("on", s === e.target));
  $("#scap").innerHTML = "<b>0" + (k + 1) + "</b> · " + caps[k]; S.set([{ fill: .55, glow: .4 }, { fill: 1, glow: .15 }, { fill: 1, glow: 1 }, { fill: 1, glow: .6 }][k]); if (k === 2) S.now({ build: .2 }), S.set({ build: 1 }); }), { rootMargin: "-45% 0px -45% 0px" }); steps.forEach(s => io.observe(s));
// 03: odds
const sv = v => Math.pow(v / 1000, 2) * 50; // 0 to 50 SOL, finer at the low end
function odds(){ const a = sv(+$("#o1").value), b = sv(+$("#o2").value), p = a + b > 0 ? a / (a + b) : 0, usd = window.__sol;
  set("o1v", fmt.num(a, 2) + " SOL"); set("o2v", fmt.num(b, 2) + " SOL"); set("oc", a > 0 ? fmt.num(p * 100, p < .1 ? 2 : 1) + "%" : "—"); $("#ob").style.setProperty("--w", (p * 100).toFixed(1) + "%");
  set("ov", a + b > 0 ? fmt.num(a + b, 2) + " SOL" + (usd ? " · " + fmt.usd((a + b) * usd) : "") : "—"); set("oe", p > 0 ? (p >= 1 ? "night" : fmt.num(1 / p, 1) + " nights") : "—"); }
$("#o1").addEventListener("input", odds); $("#o2").addEventListener("input", odds); odds();
// 04: the roll
const hex = s => s.slice(0, 10) + "…" + s.slice(-6);
const sha = async s => sha256(s);
$("#rgo").addEventListener("click", async () => { const r = +String($("#rr").value).replace(/[, ]/g, ""); if (!r) return toast("give a drand round");
  const crews = $("#rl").value.split("\n").map(l => l.trim().split(/\s+/)).filter(p => p.length >= 2 && +p[1] > 0).map(([mint, s]) => ({ mint, bag: Math.round(+s * 1e9) }));
  if (!crews.length) return toast("list at least one bag: mint and SOL");
  set("rn", "fetching round " + fmt.num(r) + "…"); let b; try { b = await beacon(r); } catch (e) { set("rn", r > roundAt() ? "that round isn't signed yet: " + fmt.date(timeOf(r)) : "drand can't be reached right now"); return; }
  const out = await roll(b.randomness, crews, sha); set("rn", "signed " + fmt.date(timeOf(r)) + " · via " + b.relay); set("r1", hex(b.randomness)); set("r2", hex(out.seed)); set("r3", out.ticket.toString().slice(0, 18) + (out.ticket.toString().length > 18 ? "…" : "")); set("r4", out.winner.length > 16 ? hex(out.winner) : out.winner);
  const tot = Number(out.total); $("#rlist").innerHTML = out.rows.map(x => `<div class="${x.mint === out.winner ? "win" : ""}"><span>${x.mint.length > 18 ? hex(x.mint) : x.mint}</span><span>${fmt.num(Number(x.bag) / 1e9, 3)} SOL</span><span>${fmt.num(Number(x.bag) / tot * 100, 1)}%</span></div>`).join("");
  term.print("<b>roll</b> round " + fmt.num(r) + " → " + out.winner); });
beat().then(() => { if (lastB) $("#rr").value = lastB.round; });
const seen = new Map(), strip = () => { $("#bs").innerHTML = [...seen.values()].sort((a, b) => b.round - a.round).slice(0, 6).map(b => `<button data-r="${b.round}"><b>${fmt.num(b.round)}</b>${b.randomness.slice(0, 12)}…</button>`).join(""); };
$("#bs").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $("#rr").value = b.dataset.r; if (!$("#rl").value.trim()) $("#rl").value = $("#rl").placeholder; $("#rgo").click(); });
const feed = async () => { try { const b = await latest(); if (!seen.size) { const back = await Promise.all([1, 2, 3, 4, 5].map(i => beacon(b.round - i).catch(() => null))); back.forEach(x => x && seen.set(x.round, x)); } if (!seen.has(b.round)) { seen.set(b.round, b); strip(); } else if (seen.size && !$("#bs").children.length) strip(); } catch (e) {} };
feed(); setInterval(feed, 3000);
// 05: tonight's crews
const board = async () => { const el = $("#board"); try { const j = await api("board"); if (!j.live) { el.innerHTML = '<div class="empty"><b>The vault opens at launch.</b> Crews show here with their bags the moment their coins join.</div>'; return; }
    if (!j.crews.length) { el.innerHTML = '<div class="empty"><b>No crews yet tonight.</b> The first coin to split its fees joins the next heist.</div>'; return; }
    const tot = j.crews.reduce((a, c) => a + c.bag, 0); el.innerHTML = '<div class="list">' + j.crews.map(c => `<div><span>${hex(c.mint)}</span><span>${fmt.num(c.bag / 1e9, 3)} SOL</span><span>${fmt.num(c.bag / tot * 100, 1)}%</span></div>`).join("") + "</div>"; }
  catch (e) { el.innerHTML = '<div class="empty">The crews can\'t be read right now. Trying again shortly.</div>'; } };
board(); setInterval(board, 30000);
term.add("odds", "odds <your SOL> <others SOL>", a => { const x = +a[0], y = +a[1]; if (!(x > 0) || !(y >= 0)) return "odds 2 10"; return "chance " + fmt.num(x / (x + y) * 100, 2) + "% · vault " + fmt.num(x + y, 2) + " SOL"; });
