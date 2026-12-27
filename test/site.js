// node test/site.js · API, the roll (browser == node), every section, mobile, honest empty states
const { chromium } = require("playwright"); const { srv, M, L } = require("./server"); const crypto = require("crypto"), fs = require("fs");
let ok = 0, bad = 0; const t = (c, n) => { c ? ok++ : (bad++, console.log("FAIL", n)); }; const U = "http://localhost:4521", OUT = process.env.SHOTS || "/tmp/loot-shots"; fs.mkdirSync(OUT, { recursive: true });
const roundAt = t => Math.floor((t / 1000 - 1692803367) / 3) + 1, rnd = r => crypto.createHash("sha256").update("r" + r).digest("hex");
srv.listen(4521, async () => {
  const call = async q => { const req = { url: "/api/loot?" + q, method: "GET" }, res = { h: {}, setHeader(k, v){ this.h[k] = v; }, end(b){ this.b = b; } }; await require("../api/loot")(req, res); return { s: res.statusCode, j: JSON.parse(res.b) }; };
  let r = await call("a=board"); t(r.s === 200 && r.j.live === false && r.j.crews.length === 0, "board: honest empty before launch");
  r = await call("a=config"); t(r.j.launch === false && r.j.board === false && r.j.keeper === null, "config: says what isn't set");
  r = await call("a=sol"); t(r.j.price === 123.45, "sol: Jupiter"); r = await call("a=nope"); t(r.s === 400, "unknown action 400");
  process.env.UPSTASH_REDIS_REST_URL = "https://fake.upstash.io"; process.env.UPSTASH_REDIS_REST_TOKEN = "x"; M.db.hashes = { "loot:bags": { MintA111111111111111111111111111111111111: "3200000000", MintB111111111111111111111111111111111111: "1100000000", MintC: "0" } }; L.memo.delete("board");
  r = await call("a=board"); t(r.j.live && r.j.crews.length === 2 && r.j.crews[0].bag === 3.2e9, "board: reads bags, drops empty ones, biggest first");
  // the roll in node
  const H = await import("../assets/js/heist.js"), sha = async s => crypto.createHash("sha256").update(s).digest("hex"), R0 = 37000000;
  const crews = [{ mint: "mintB", bag: 1.1e9 }, { mint: "mintA", bag: 3.2e9 }, { mint: "mintC", bag: .4e9 }];
  const o = await H.roll(rnd(R0), crews, sha); t(o.list === "mintA:3200000000,mintB:1100000000,mintC:400000000", "roll: sorted list by mint");
  t(o.ticket === BigInt("0x" + await sha(rnd(R0) + "|" + o.list)) % 4700000000n, "roll: ticket = seed mod total");
  let wins = { mintA: 0, mintB: 0, mintC: 0 }; for (let i = 0; i < 3000; i++) { const x = await H.roll(rnd(i), crews, sha); wins[x.winner]++; } t(Math.abs(wins.mintA / 3000 - 3.2 / 4.7) < .04 && Math.abs(wins.mintC / 3000 - .4 / 4.7) < .03, "roll: wins track bags over 3000 nights " + JSON.stringify(wins));
  // browser
  const B = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  const page = async (path, o) => { o = o || {}; const ctx = await B.newContext({ viewport: o.vp || { width: 1440, height: 900 }, isMobile: !!o.mobile });
    await ctx.route(/drand\.(sh|cloudflare\.com)/, rt => { const m = rt.request().url().match(/public\/(\d+)$/), rr = m ? +m[1] : roundAt(Date.now()); rt.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ round: rr, randomness: rnd(rr), signature: "00" }) }); });
    const p = await ctx.newPage(); p.errs = []; p.on("pageerror", e => p.errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) p.errs.push(m.text()); }); await p.goto(U + path); await p.waitForTimeout(o.wait || 2500); return p; };
  let p = await page("/?nointro"); t(p.errs.length === 0, "home: no errors " + p.errs.join(" | ")); await p.screenshot({ path: OUT + "/home.png" });
  t(/^\d\d:\d\d:\d\d$/.test(await p.textContent("#c1")), "hero: countdown to 21:00 UTC");
  const d = new Date(), h21 = (() => { let x = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 21); if (x <= Date.now()) x += 864e5; return x; })(), want = Math.ceil((h21 / 1000 - 1692803367) / 3) + 1;
  t((await p.textContent("#c2")).replace(/,/g, "") === String(want), "hero: tonight's drand round is the first after 21:00");
  t((await p.textContent("#c4")) === "$123.45", "hero: SOL");
  t((await p.$$eval("main section", s => s.map(x => x.id))).join() === "top,thief,heist,odds,roll,tonight,rules,faq,", "home: sections in order");
  await p.fill("#mint", "MintA111111111111111111111111111111111111"); await p.click("#mgo"); await p.waitForTimeout(400); const h = crypto.createHash("sha256").update("MintA111111111111111111111111111111111111").digest("hex"); t((await p.textContent("#th")).replace("sha256 · ", "") === h, "thief: sha256 of the mint");
  await p.fill("#mint", "nope"); await p.click("#mgo"); await p.waitForTimeout(200); t(/isn't a Solana address/.test(await p.textContent("#toast")), "thief: refuses junk");
  await p.$eval("#o1", e => { e.value = 500; e.dispatchEvent(new Event("input")); }); await p.$eval("#o2", e => { e.value = 500; e.dispatchEvent(new Event("input")); }); t((await p.textContent("#oc")) === "50.0%", "odds: equal bags, 50%");
  await p.fill("#rr", String(R0)); await p.fill("#rl", "mintB 1.1\nmintA 3.2\nmintC 0.4"); await p.click("#rgo"); await p.waitForTimeout(600); t((await p.textContent("#r4")) === o.winner && (await p.$$("#rlist .win")).length === 1, "roll: browser picks the same winner as node");
  t(/fetching|signed/.test(await p.textContent("#rn")), "roll: reads the beacon");
  t((await p.$$("#board .list div")).length === 2, "tonight: board lists crews");
  for (const id of ["thief", "heist", "odds", "roll", "tonight", "rules"]) { await p.evaluate(i => document.getElementById(i).scrollIntoView(), id); await p.waitForTimeout(1300); await p.screenshot({ path: OUT + "/" + id + ".png" }); }
  await p.evaluate(() => document.querySelector('.st[data-k="2"]').scrollIntoView({ block: "center" })); await p.waitForTimeout(1500); t(await p.$eval('.st[data-k="2"]', e => e.classList.contains("on")), "heist: steps light as you scroll"); await p.screenshot({ path: OUT + "/heist2.png" });
  t((await p.$$("#bs button")).length === 6, "roll: strip of the last six rounds");
  await p.evaluate(() => document.getElementById("thief").scrollIntoView()); await p.waitForTimeout(1500); t(await p.$eval("#lineup", c => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return n > 2000; }), "thief: lineup draws twelve thieves"); await p.screenshot({ path: OUT + "/lineup.png" });
  t(/^\d{6}$/.test(await p.$$eval("#tc2 .d", ds => ds.map(d => d.textContent).join(""))), "tonight: digit countdown");
  t(await p.evaluate(() => { document.getElementById("odds").scrollIntoView(); scrollBy(0, 100); return new Promise(r => setTimeout(() => r(document.querySelector('.top .links a[href="/#odds"]').classList.contains("on")), 400)); }), "nav: scroll spy marks the section");
  await p.close();
  p = await page("/", { wait: 1200 }); t(await p.evaluate(() => document.documentElement.classList.contains("i")), "intro: plays on first visit"); await p.screenshot({ path: OUT + "/intro.png" }); await p.waitForTimeout(3600); t(!(await p.evaluate(() => document.documentElement.classList.contains("i"))) && p.errs.length === 0, "intro: ends by itself"); await p.close();
  delete process.env.UPSTASH_REDIS_REST_URL; L.memo.delete("board"); p = await page("/?nointro"); t(/opens at launch/.test(await p.textContent("#board")), "tonight: honest empty before launch"); await p.close();
  p = await page("/docs"); t(p.errs.length === 0 && /LOOT\(7\)/.test(await p.textContent("main")), "docs: renders"); await p.screenshot({ path: OUT + "/docs.png" }); await p.close();
  p = await page("/nowhere"); t(/Nothing To Steal/.test(await p.textContent("main")), "404"); await p.close();
  p = await page("/?nointro", { vp: { width: 390, height: 844 }, mobile: true }); t(p.errs.length === 0 && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "mobile: no sideways scroll"); await p.screenshot({ path: OUT + "/mobile.png" }); await p.close();
  for (const f of ["index", "docs"]) { const s = fs.readFileSync(__dirname + "/../" + f + ".html", "utf8").replace(/<script[\s\S]*?<\/script>|placeholder="[^"]*"/g, ""); t(!/\b(demo|preview|lorem|sample)\b/i.test(s), f + ": no demo words"); }
  await B.close(); srv.close(); console.log(ok + "/" + (ok + bad) + " pass"); process.exit(bad ? 1 : 0); });
