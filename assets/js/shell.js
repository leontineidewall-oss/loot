// loot · every page: the nav countdown, the clock, the terminal, smooth scroll, the little thief in the wordmark
import { $, set, fmt, clock, navSolid, reveal, words, glide, term, heistAt, roundFor, roundAt, latest } from "./core.js?v=1";
import { cells, live } from "./grid.js?v=1";
export const hms = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return [s / 3600 | 0, (s % 3600) / 60 | 0, s % 60].map(n => String(n).padStart(2, "0")).join(":"); };
export function shell(){ clock(); navSolid(); words(); reveal(); glide(); term.init();
  const wm = $("#wmc"); if (wm) live(wm, cells({ n: 24, maskW: .92 }), { spin: .2 });
  const ec = $("#ec"); if (ec) live(ec, cells({ n: 40 }), { spin: .15 });
  const t = () => set("nh", hms(heistAt() - Date.now())); t(); setInterval(t, 1000);
  // scroll spy: the nav marks the section you're in
  const links = [...document.querySelectorAll(".top .links a")].filter(a => a.hash), secs = links.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
  if (secs.length) { const spy = () => { const y = innerHeight * .4; let on = null; for (const s of secs) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) on = s.id; } links.forEach(a => a.classList.toggle("on", a.hash === "#" + on)); }; addEventListener("scroll", spy, { passive: true }); spy(); }
  term.add("tonight", "when the doors lock and which round rolls", () => { const h = heistAt(); return "doors lock " + fmt.date(h) + " · in " + hms(h - Date.now()) + "\ndice: drand round " + fmt.num(roundFor(h)); });
  term.add("round", "the drand round now", async () => { const b = await latest(); return "round " + fmt.num(b.round) + " · " + b.randomness.slice(0, 32) + "… · via " + b.relay; });
  term.add("goto", "goto thief|heist|odds|roll|tonight|rules", a => { const e = document.getElementById(a[0] || ""); if (!e) return "sections: thief heist odds roll tonight rules"; e.scrollIntoView({ behavior: "smooth" }); term.close(); }); }
