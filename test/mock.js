// Fake Webull connector for testing the page offline. Deterministic random walk.
(() => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const tk = 0.25, q = (p) => Math.round(p / tk) * tk;
  const now0 = Date.now();
  const M1 = [];
  let p = 6000;
  const start = Math.floor((now0 - 30 * 3600000) / 60000) * 60000;
  for (let t = start; t <= now0; t += 60000) {
    const k = (now0 - t) / 60000;
    let drift = 0.15;
    if (k < 140 && k > 80) drift = 0;
    if (k <= 80 && k > 70) drift = -0.6;
    if (k <= 70) drift = 0.5;
    const o = p;
    const c = q(o + drift + (rnd() - 0.5) * 3);
    const h = q(Math.max(o, c) + rnd() * 1.5), l = q(Math.min(o, c) - rnd() * 1.5);
    M1.push({ t, o, h, l, c, v: Math.round(300 + rnd() * 900) });
    p = c;
  }
  const iso = (t) => new Date(t).toISOString();
  const bar = (b) => ({ time: iso(b.t), open: b.o, high: b.h, low: b.l, close: b.c, volume: b.v });
  function agg(tf, count) {
    const m = new Map();
    for (const b of M1) { const s = Math.floor(b.t / tf) * tf; const x = m.get(s); if (!x) m.set(s, { ...b, t: s }); else { x.h = Math.max(x.h, b.h); x.l = Math.min(x.l, b.l); x.c = b.c; x.v += b.v; } }
    return [...m.values()].slice(-count).reverse().map(bar);
  }
  let last = p, tickT = Date.now();
  const mesOff = 2.5;
  const fillT = Date.now() - 25 * 60000;
  const fillP = q(M1.find((b) => b.t >= fillT).c + mesOff);
  const tools = {
    get_futures_bars: (i) => {
      const sym = i.symbols, tf = (+String(i.timespan).slice(1) || 1) * 60000; // M1, M5, M15, M60, M240
      let rows = agg(tf, Math.min(+i.count || 100, 1200));
      if (/^MES/.test(sym)) rows = rows.map((r) => ({ ...r, open: r.open + mesOff, high: r.high + mesOff, low: r.low + mesOff, close: r.close + mesOff }));
      return [{ symbol: sym, result: rows }];
    },
    get_futures_tick: () => {
      const out = [], n = Date.now();
      for (let t = tickT; t < n; t += 120) { last = q(last + (rnd() - 0.48) * 0.6); out.push({ time: String(t), price: String(last), volume: String(1 + Math.floor(rnd() * 8)), side: rnd() > 0.5 ? "B" : "S" }); }
      tickT = n;
      return { result: out };
    },
    get_futures_depth: () => ({ quote_time: String(Date.now()), bids: Array.from({ length: 10 }, (_, i) => ({ price: String(q(last - tk * (i + 1))), size: String(20 + Math.floor(rnd() * 200)) })), asks: Array.from({ length: 10 }, (_, i) => ({ price: String(q(last + tk * i)), size: String(20 + Math.floor(rnd() * 200)) })) }),
    get_futures_snapshot: () => [{ symbol: "ESZ6", price: last, open: 6000, high: 6100, low: 5990, pre_close: 6010, change: last - 6010, change_ratio: (last - 6010) / 6010 }, { symbol: "MESZ6", price: q(last + mesOff), change: 0, change_ratio: 0 }],
    get_futures_instruments: (i) => [{ symbol: i.code + "Z6", last_trading_date: "2026-12-18", contract_month: "202612" }, { symbol: i.code + "H7", last_trading_date: "2027-03-19", contract_month: "202703" }],
    get_account_list: () => [{ account_id: "TESTFUT", account_class: "FUTURES", account_label: "Futures" }],
    get_account_positions: () => [{ symbol: "MESZ6", quantity: "1", avg_cost: String(fillP) }],
    get_open_orders: () => [{ orders: [{ symbol: "MESZ6", side: "SELL", status: "SUBMITTED", order_type: "LIMIT", total_quantity: "1", filled_quantity: "0", limit_price: String(fillP + 8) }, { symbol: "MESZ6", side: "SELL", status: "SUBMITTED", order_type: "STOP_LOSS", total_quantity: "1", filled_quantity: "0", stop_price: String(fillP - 5) }] }],
    get_order_history: () => [{ orders: [{ symbol: "MESZ6", side: "BUY", status: "FILLED", order_type: "MARKET", total_quantity: "1", filled_quantity: "1", filled_price: String(fillP), filled_time: String(fillT), order_id: "X1" }] }],
  };
  const mcp = { callTool: async (server, tool, input) => { await new Promise((r) => setTimeout(r, 20)); if (!tools[tool]) { const e = new Error("no tool"); e.code = "not_in_manifest"; throw e; } return { payload: tools[tool](input) }; } };
  window.claude = { use: async (n) => (n === "mcp" ? mcp : null) };
})();
