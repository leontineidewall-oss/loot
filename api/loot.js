// one endpoint: /api/loot?a=sol | slot | coin | board | config
const L = require("./_lib");
function send(res, code, body, age){ res.statusCode = code; res.setHeader("content-type", "application/json; charset=utf-8"); res.setHeader("access-control-allow-origin", "*");
  res.setHeader("cache-control", age ? "public, max-age=0, must-revalidate" : "no-store"); if (age) res.setHeader("vercel-cdn-cache-control", "max-age=" + age + ", stale-while-revalidate=" + age * 2); res.end(JSON.stringify(body)); }
const q = (req, k) => (new URL(req.url, "http://x").searchParams.get(k) || "").trim();
const A = {
  async sol(){ return [200, await L.sol(), 30]; },
  async slot(){ return [200, await L.slot(), 2]; },
  async coin(){ return [200, await L.coin(), 15]; },
  async board(){ return [200, await L.board(), 10]; },
  async config(){ return [200, { launch: !!process.env.LOOT_MINT, mint: process.env.LOOT_MINT || null, board: L.UP(), keeper: process.env.LOOT_KEEPER || null, chain: L.CHAIN.hash }, 60]; } };
module.exports = async (req, res) => { const a = A[q(req, "a")]; if (!a) return send(res, 400, { error: "unknown action" });
  try { const [code, b, age] = await a(req); send(res, code, b, age); } catch (e) { send(res, [400, 404, 503].includes(e.status) ? e.status : 502, { error: (e && e.message) || "unavailable right now" }); } };
