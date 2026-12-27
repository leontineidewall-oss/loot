// loot · the server. SOL from Jupiter, the slot from Solana, tonight's crews from the keeper's store. Nothing here is filled in by hand.
const crypto = require("crypto");
const JUP = "https://lite-api.jup.ag", SOL = "So11111111111111111111111111111111111111112";
const RPC = () => process.env.SOLANA_RPC || "https://api.mainnet-beta.solana.com";
async function http(url, o, ms){ const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms || 9000);
  try { const r = await fetch(url, Object.assign({ signal: ctl.signal, headers: { accept: "application/json", "content-type": "application/json" } }, o || {}));
    const j = await r.json().catch(() => null); if (!r.ok) { const e = new Error((j && (j.reason || j.error || j.message)) || "http " + r.status); e.status = r.status; throw e; } return j; } finally { clearTimeout(to); } }
const memo = new Map();
async function cached(k, ms, fn){ const m = memo.get(k); if (m && Date.now() - m.t < ms) return m.v; if (m && m.p) return m.p; const p = fn(); memo.set(k, Object.assign(m || {}, { p }));
  try { const v = await p; memo.set(k, { t: Date.now(), v }); return v; } catch (e) { if (m && m.v !== undefined) { memo.set(k, m); delete m.p; return m.v; } memo.delete(k); throw e; } }
const n = v => v == null || v === "" || isNaN(+v) ? null : +v;

// drand quicknet: the public clock every call is sealed to
const CHAIN = { hash: "52db9ba70e0cc0f6eaf7803dd07447a1f5477735fd3f661792ba94600c84e971", genesis: 1692803367, period: 3 };
const roundAt = t => Math.floor((t / 1000 - CHAIN.genesis) / CHAIN.period) + 1, timeOf = r => (CHAIN.genesis + (r - 1) * CHAIN.period) * 1000;

async function sol(){ return cached("sol", 3e4, async () => { const l = await http(JUP + "/tokens/v2/search?query=" + SOL); const t = Array.isArray(l) ? l.find(x => x && x.id === SOL) : null;
  if (!t) throw new Error("can't read SOL right now"); return { price: n(t.usdPrice), ch24h: t.stats24h ? n(t.stats24h.priceChange) : null }; }); }
async function slot(){ return cached("slot", 4e3, async () => { const j = await http(RPC(), { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getSlot", params: [{ commitment: "confirmed" }] }) });
  if (!j || j.result == null) throw new Error("can't read the slot right now"); return { slot: j.result, at: Date.now() }; }); }
async function coin(){ const m = process.env.LOOT_MINT; if (!m) return { live: false };
  return cached("coin", 2e4, async () => { const l = await http(JUP + "/tokens/v2/search?query=" + m); const t = Array.isArray(l) ? l.find(x => x && x.id === m) : null;
    return { live: true, mint: m, price: t ? n(t.usdPrice) : null, mcap: t ? n(t.mcap) : null, holders: t ? n(t.holderCount) : null }; }); }

const UP = () => !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
async function up(cmd){ const r = await http(process.env.UPSTASH_REDIS_REST_URL, { method: "POST", headers: { authorization: "Bearer " + process.env.UPSTASH_REDIS_REST_TOKEN, "content-type": "application/json" }, body: JSON.stringify(cmd) }); return r && r.result; }
// tonight's crews: the keeper writes loot:bags as mint -> lamports
async function board(){ if (!UP()) return { live: false, crews: [] }; return cached("board", 1e4, async () => { const r = await up(["HGETALL", "loot:bags"]) || []; const crews = []; for (let i = 0; i < r.length; i += 2) { const bag = n(r[i + 1]); if (bag > 0) crews.push({ mint: r[i], bag }); } crews.sort((a, b) => b.bag - a.bag); return { live: true, crews }; }); }
module.exports = { sol, slot, coin, board, roundAt, timeOf, CHAIN, memo, UP };
