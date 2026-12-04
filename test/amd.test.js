// Self-check for the AMD marks in structure(). Run: node test/amd.test.js
// Data: ESZ6 5-minute bars, 2026-12-04 13:00–18:45 UTC (8:00–13:45 ET), the sell-off the user marked as A → M → D.
const assert = require("assert");
const fs = require("fs");
const path = require("path");

const src = fs.readFileSync(path.join(__dirname, "../order-flow.html"), "utf8");
const code = src.slice(src.indexOf("  const M5 = 300000;"), src.indexOf("  // VWAP at the end of each minute"));

const rows = `13:00 7376.25 7377 7371.75 7373|13:05 7372.75 7374.5 7370.25 7371|13:10 7370.75 7372.25 7369.5 7371.5|13:15 7371.5 7376.25 7368.25 7373.25
13:20 7373 7373.75 7369 7372|13:25 7371.75 7375 7368.75 7372.5|13:30 7372.5 7395.75 7371 7387|13:35 7386.75 7392 7377.5 7391.75
13:40 7391.75 7394.75 7384.75 7394.75|13:45 7394.25 7394.5 7385 7386.75|13:50 7386.5 7394 7383.75 7393|13:55 7393 7396.25 7359.25 7361.5
14:00 7361.5 7379.75 7361 7378.5|14:05 7378.25 7384.75 7377 7381.5|14:10 7381.5 7383.75 7375 7375.5|14:15 7375.25 7378 7370 7373.75
14:20 7373.5 7374.75 7366.25 7366.75|14:25 7366.75 7372.25 7361.5 7362.75|14:30 7362.75 7384 7352.5 7378.75|14:35 7378.75 7379 7358.25 7360.5
14:40 7360.75 7370.5 7354.75 7361.5|14:45 7361.75 7363.75 7329 7329|14:50 7329 7353.75 7326.25 7350.75|14:55 7351 7362.75 7343 7344.25
15:00 7344.5 7347.5 7333.75 7335.5|15:05 7335.5 7335.75 7310.5 7317.25|15:10 7317.5 7336.5 7317 7328.5|15:15 7328.5 7343.5 7318.75 7334.5
15:20 7334.5 7339.25 7319.75 7320|15:25 7319.75 7325.5 7314.5 7322.25|15:30 7322.25 7331 7315.5 7319.25|15:35 7319.25 7331.75 7317 7328
15:40 7328 7340.5 7321 7334.75|15:45 7334.75 7335.75 7318.5 7322.75|15:50 7322.75 7334.25 7321 7331.75|15:55 7331.75 7340.25 7320.75 7321
16:00 7320.75 7329 7319 7322.25|16:05 7322 7328 7319.25 7325.5|16:10 7325.75 7331.75 7323.5 7331.25|16:15 7331.5 7335.25 7326.75 7331.5
16:20 7331.5 7335.75 7326.75 7331.25|16:25 7331.25 7338.5 7327.75 7335.5|16:30 7335.75 7339.5 7324.5 7330|16:35 7330.25 7342.75 7330.25 7339.25
16:40 7339 7341.25 7328.75 7328.75|16:45 7329 7338.25 7327.75 7337|16:50 7337 7340.5 7334 7338.25|16:55 7338.25 7349.5 7337.25 7344
17:00 7343.75 7345.5 7339.75 7340.5|17:05 7340.5 7344.75 7332 7335|17:10 7335.25 7341.75 7334 7337.5|17:15 7337.75 7338.75 7329.5 7332.75
17:20 7332.5 7339.75 7328.25 7335|17:25 7335 7335.5 7330.5 7331.25|17:30 7331.25 7331.25 7324.5 7325.25|17:35 7325.25 7325.25 7312.25 7312.5
17:40 7312.5 7322.75 7307.5 7319.75|17:45 7319.75 7323 7315.75 7318.5|17:50 7318.5 7324.75 7317 7317|17:55 7317 7319 7309.5 7309.75
18:00 7309.75 7314.75 7302.25 7306|18:05 7305.75 7307.75 7295.5 7302.75|18:10 7303 7308 7301.5 7306.5|18:15 7306.5 7311 7301.75 7302.5
18:20 7302.5 7315.75 7300.5 7311.5|18:25 7311.25 7312.75 7307.75 7308.75|18:30 7308.5 7318.5 7306.25 7307.25|18:35 7307.25 7312.75 7303.75 7312.25
18:40 7312 7314.5 7306 7306.5|18:45 7306.75 7313.75 7306.25 7312.25`.split(/[|\n]/).map((r) => {
  const [hm, o, h, l, c] = r.trim().split(" ");
  return { t: Date.parse("2026-12-04T" + hm + ":00Z"), o: +o, h: +h, l: +l, c: +c, v: 1 };
});

const D = { m5: rows, m5At: rows[rows.length - 1].t + 600000 };
const S = { swN: 2, tick: 0.25, msTf: 300000 }, GEN = { bars: 0 }, CACHE = {};
const MS_TF = { 300000: ["M5", "5m", "5-min"], 900000: ["M15", "15m", "15-min"] };
const candleAt = () => null, fP = (p) => p.toFixed(2);
const tHM = (t) => new Date(t - 5 * 3600000).toISOString().slice(11, 16); // ET, December
Date.now = () => D.m5At;
const { structure, candlesOf } = new Function("D", "S", "GEN", "CACHE", "candleAt", "fP", "tHM", "MS_TF", code + "\nreturn { structure, candlesOf };")(D, S, GEN, CACHE, candleAt, fP, tHM, MS_TF);

const st = structure();
for (const b of st.boxes) {
  const m = b.manip, z = b.dz;
  console.log("A", tHM(b.t0), "–", tHM(b.t1), fP(b.lo), "–", fP(b.hi),
    m ? "| M " + (m.dir > 0 ? "down" : "up") + " to " + fP(m.x) + " at " + tHM(m.t) : "",
    z ? "| D " + (z.dir > 0 ? "up" : "down") + " " + fP(z.from) + "→" + fP(z.x) + " confirmed " + tHM(z.conf) : "");
}
console.log("phase:", st.phase.name, "-", st.phase.text);

// The user's example: a range, a fake push up to the 11:55 ET high (7349.50), then the drop.
const ex = st.boxes.find((b) => b.manip && b.manip.x === 7349.5);
assert.ok(ex, "the 11:55 push to 7349.50 is marked M");
assert.strictEqual(ex.manip.dir, -1, "M is a fake move up (bearish)");
assert.ok(ex.dz && ex.dz.dir === -1, "followed by D down");
assert.ok(ex.dz.x <= 7307.5, "the D leg reaches at least the 12:40 ET low");
assert.ok(st.events.some((e) => e.kind === "MANIP") && st.events.some((e) => e.kind === "DIST"), "M and D events exist");
// Other candle sizes: 15-minute bars (built here from the same 5-minute rows) go through the same engine.
const m15 = [];
for (const r of rows) { const t = Math.floor(r.t / 900000) * 900000, x = m15[m15.length - 1]; if (x && x.t === t) { x.h = Math.max(x.h, r.h); x.l = Math.min(x.l, r.l); x.c = r.c; } else m15.push({ ...r, t }); }
Object.assign(D, { msb: m15, msbAt: D.m5At, msbTf: 900000 });
const c15 = candlesOf(900000);
assert.strictEqual(c15.length, m15.length, "every 15-minute bar is a candle");
// "now" is 18:55, so the 18:45 bar (closes 19:00) is still forming
assert.ok(c15.slice(0, -1).every((c) => c.done) && !c15[c15.length - 1].done, "closed bars done, the 18:45 bar forming");
const st15 = structure(900000);
assert.strictEqual(st15.done.length, m15.length - 1);
assert.ok(st15.swings.length > 0, "15-minute swings found");
assert.strictEqual(structure().done.length, rows.length, "the 5-minute structure is cached separately");
console.log("15m:", st15.swings.map((s) => s.lbl + "@" + tHM(s.t)).join(" "), "|", st15.phase.name, "-", st15.phase.text);
console.log("amd ok");
