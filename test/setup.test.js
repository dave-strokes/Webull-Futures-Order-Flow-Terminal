// Self-check for gradeSetup() in order-flow.html. Run: node test/setup.test.js
const assert = require("assert");
const fs = require("fs");
const path = require("path");

const src = fs.readFileSync(path.join(__dirname, "../order-flow.html"), "utf8");
const gradeSetup = eval("(" + src.match(/function gradeSetup[\s\S]*?\n  }\n/)[0] + ")");

// The 2026-12-04 case: long at a swept LL in a downtrend, candle closed up, flow −26.
const long = { d: 1, inv: 7352.25, withTrend: false, conf: ["the 09:40 candle closed up"] };
assert.strictEqual(gradeSetup(long, 7361.5, -26), "Forming", "counter-trend + flow against: not Confirmed");
assert.strictEqual(gradeSetup(long, 7361.5, 0), "Confirmed", "counter-trend, neutral flow: Confirmed");
assert.strictEqual(gradeSetup(long, 7343.5, 0), "Failing", "price under the invalidation");
assert.strictEqual(gradeSetup({ ...long, withTrend: true }, 7361.5, -26), "Confirmed", "with-trend keeps Confirmed");
assert.strictEqual(gradeSetup({ ...long, conf: [] }, 7361.5, 0), "Forming");

const short = { d: -1, inv: 7400, withTrend: false, conf: ["closed down"] };
assert.strictEqual(gradeSetup(short, 7401, 0), "Failing", "short: price over the invalidation");
assert.strictEqual(gradeSetup(short, 7390, 30), "Forming", "short counter-trend, flow up");
assert.strictEqual(gradeSetup(short, 7390, -30), "Confirmed");
console.log("setup ok");
