// Self-check for providers/provider.example.js. Run: node test/provider.test.js
const assert = require("assert");
const fs = require("fs");
const path = require("path");

const src = fs.readFileSync(path.join(__dirname, "../providers/provider.example.js"), "utf8");
const sent = [];
let reply = { status: 200, body: { ok: 1 } };
global.window = {};
global.fetch = async (url, opts) => {
  sent.push({ url, body: JSON.parse(opts.body) });
  return { status: reply.status, ok: reply.status < 300, json: async () => reply.body, text: async () => "bad key" };
};
// Unset placeholder: a clear error, nothing sent.
eval(src);
(async () => {
  const unset = await window.claude.use("mcp");
  await assert.rejects(unset.callTool("Webull", "get_futures_bars", {}), (e) => e.code === "tool_error" && /PROXY_URL/.test(e.message));
  assert.strictEqual(sent.length, 0);

  eval(src.replace("https://YOUR-PROXY-URL", "http://localhost:8787"));
  const p = await window.claude.use("mcp");
  assert.strictEqual(await window.claude.use("other"), null);

  assert.deepStrictEqual(await p.callTool("Webull", "get_futures_depth", { symbol: "ESZ6" }), { payload: { ok: 1 } });
  assert.deepStrictEqual(sent[0], { url: "http://localhost:8787/get_futures_depth", body: { symbol: "ESZ6" } });

  const code = (tool) => p.callTool("Webull", tool, {}).then(() => "none", (e) => e.code);
  assert.strictEqual(await code("place_futures_instruction"), "not_in_manifest");
  assert.strictEqual(sent.length, 1, "order tools must never reach the proxy");
  reply = { status: 429 }; assert.strictEqual(await code("get_futures_tick"), "rate_limited");
  reply = { status: 404 }; assert.strictEqual(await code("get_open_orders"), "not_in_manifest");
  reply = { status: 401 }; assert.strictEqual(await code("get_futures_bars"), "tool_error");
  console.log("provider ok");
})().catch((e) => { console.error(e); process.exit(1); });
