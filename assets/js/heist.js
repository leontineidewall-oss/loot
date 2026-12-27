// loot · the roll. Same code in the browser and on the server, so anyone can check a night.
// crews: [{ mint, bag }] with bag in lamports. randomness: drand's hex for the night's round.
export function listOf(crews){ return crews.filter(c => c.bag > 0).slice().sort((a, b) => a.mint < b.mint ? -1 : a.mint > b.mint ? 1 : 0).map(c => c.mint + ":" + Math.round(c.bag)).join(","); }
export async function roll(randomness, crews, sha){ const list = listOf(crews), rows = list ? list.split(",").map(s => { const [mint, bag] = s.split(":"); return { mint, bag: BigInt(bag) }; }) : [];
  const total = rows.reduce((a, r) => a + r.bag, 0n); if (!total) return { list, total: 0n, seed: null, ticket: null, winner: null };
  const seed = await sha(randomness + "|" + list), ticket = BigInt("0x" + seed) % total; let acc = 0n, winner = null;
  for (const r of rows) { acc += r.bag; if (ticket < acc) { winner = r.mint; break; } }
  return { list, total, seed, ticket, winner, rows }; }
