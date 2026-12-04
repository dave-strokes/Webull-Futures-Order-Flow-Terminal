// Bring-your-own-data provider. Copy to provider.js and set PROXY_URL.
//
// The page calls nine read-only tools. This file forwards each call to YOUR data proxy:
//   POST {PROXY_URL}/{tool}   body: the tool's input as JSON   reply: the payload as JSON
// Your proxy holds the API keys (see ../.env.example) and maps each tool to your broker's API
// (Webull OpenAPI, or any other brokerage / data vendor). Keys never go in this file:
// anything in a browser page is readable by whoever opens it.
//
// Payload shapes the page expects (test/mock.js returns working examples of each).
// Every get_futures_* input also carries category: "US_FUTURES"; depth also gets depth: "10"; snapshot symbols are comma-separated.
//   get_futures_bars        {symbols, timespan: "M1"|"M5", count}  -> [{symbol, result: [{time, open, high, low, close, volume}]}] newest first
//   get_futures_tick        {symbol, count}                         -> {result: [{time (ms), price, volume, side: "B"|"S"}]}
//   get_futures_depth       {symbol}                                -> {quote_time, bids: [{price, size}], asks: [{price, size}]} 10 levels
//   get_futures_snapshot    {symbols}                               -> [{symbol, price, open, high, low, pre_close, change, change_ratio}]
//   get_futures_instruments {code}                                  -> [{symbol, last_trading_date, contract_month}]
//   get_account_list        {}                                      -> [{account_id, account_class: "FUTURES", account_label}]
//   get_account_positions   {account_id}                            -> [{symbol, quantity, avg_cost}]
//   get_open_orders         {account_id, page_size}                 -> [{orders: [{symbol, side, status, order_type, total_quantity, filled_quantity, limit_price, stop_price}]}]
//   get_order_history       {account_id, start_date, end_date, page_size} -> [{orders: [{..., filled_price, filled_time, order_id}]}]
// Account tools are optional: if your proxy doesn't have them, return HTTP 404 and the page hides account data.
(() => {
  // ==========================================================================================
  // >>> SET THIS: the address of YOUR data proxy (the server that holds your API keys). <<<
  // "http://localhost:8787" is only an example: a proxy on your own computer, port 8787
  // (the same port as PROXY_PORT in .env.example). Nothing runs there until you start one.
  // Proxy hosted somewhere else? Put its address here, for example "https://data.example.com".
  // ==========================================================================================
  const PROXY_URL = "http://localhost:8787";

  // Read only. Order placement tools are deliberately not forwarded.
  const TOOLS = new Set(["get_futures_bars", "get_futures_tick", "get_futures_depth", "get_futures_snapshot", "get_futures_instruments",
    "get_account_list", "get_account_positions", "get_open_orders", "get_order_history"]);
  const fail = (code, message) => Object.assign(new Error(message), { code });

  const provider = {
    async callTool(_server, tool, input) {
      if (!TOOLS.has(tool)) throw fail("not_in_manifest", tool + " is not a read-only tool");
      const res = await fetch(PROXY_URL + "/" + tool, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input || {}) });
      // Codes match the ones the page already handles: back off on 429, hide account data on 404, show the message otherwise.
      if (res.status === 429) throw fail("rate_limited", "rate limited");
      if (res.status === 404) throw fail("not_in_manifest", tool + " not supported by this proxy");
      if (!res.ok) throw fail("tool_error", (await res.text()).slice(0, 200) || "HTTP " + res.status);
      return { payload: await res.json() };
    },
  };

  // The page looks for this interface (the same one test/mock.js provides).
  window.claude = { use: async (name) => (name === "mcp" ? provider : null) };
})();
