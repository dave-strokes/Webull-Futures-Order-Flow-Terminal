# Order Flow Terminal

An order flow trading terminal for CME index futures, built as a single HTML page that runs inside [Claude](https://claude.ai) as an artifact. It reads market data and your account through Claude's Webull connector.

**Read only.** The page can't place, change or cancel orders. It only calls Webull's market data tools and the read-only account tools (account list, positions, open orders, order history).

Please see [LIMITATIONS.md](LIMITATIONS.md) for what it can't do as well as other important information.

If you've found any problems or have any questions, I ask you to [please put them here](https://github.com/dave-strokes/Webull-Futures-Order-Flow-Terminal/issues).

> **Disclaimer:** this most likely still needs a lot of work. Nothing here is trading advice.

## Do I need a subscription?

**To try it out: no.** Test mode runs on made-up prices, trades and an order book, with no Webull, no Claude and no subscription. Every panel works. See [Testing without Webull](#testing-without-webull).

**For real market data: yes.** Pick one:

1. **Claude with the Webull connector.** You need:
   - a Claude account with the Webull connector connected
   - a Webull futures account
   - **CME Group Futures Level 2** market data in Webull. The page reads the 10-level order book and tick-by-tick trades, which are Level 2 data. Free Level 1 (top of book only) won't fill the heatmap, ladder or tape. Check the current price in the Webull app; Webull has offered free Level 2 to new futures clients as a promotion.
2. **Bring your own data.** Any provider (Databento, Rithmic, CQG, dxFeed and so on) with that provider's own subscription, plus a proxy server you write. None is included. See [Bring your own data](#bring-your-own-data).

Using Webull's developer API (OpenAPI) for option 2? Its market data subscription is separate from the one in the Webull app, so Level 2 bought in the app doesn't cover the API.

## What's in it

- **Liquidity heatmap.** Resting size at each price over time, built from Webull's 10-level order book, with big trades as bubbles, a volume profile, VWAP and key levels. Optional candles and a range cone.
- **Footprint chart.** 1-minute bid × ask, delta or volume per price, with stacked imbalances, unfinished auctions and absorption marks. Zoom with the scroll wheel; drag to pan.
- **Market structure (5 min).** Confirmed swings (HH/HL/LH/LL), BOS and CHoCH, liquidity sweeps, AMD ranges and Wyckoff labels, and levels: VWAP, prior day, overnight, opening range.
- **MES and your fills.** The traded contract with your fills, average entry, working orders and unrealized P&L, synced in time with the heatmap. Paper fills can be entered by hand.
- **Trade setup widget.** Plain-English Wait / Setup Forming / Setup Confirmed / Review Exit read of the structure, levels and flow. Not advice.
- **DOM ladder, time & sales, cumulative delta, levels list.**
- **Workspace.** Resizable, movable and hideable panels, layout presets, drawing tools (lines, rays, zones), color settings and heatmap palettes, and a contract picker (S&P, Nasdaq, Dow, Russell).
- **Recording.** Webull only sends the live order book, so the heatmap fills in while the page is open. It keeps everything since the last 18:00 ET open, saved in the browser, and keeps recording while minimized.

## Requirements

- A Claude account with the **Webull connector** connected.
- A Webull futures account with CME Group Futures Level 2 market data (see [Do I need a subscription?](#do-i-need-a-subscription)).

Opened as a plain web page, it only shows "Live data only works when this page is open in Claude with your Webull connector."

## Running it

1. In Claude, ask it to publish `order-flow.html` as an artifact (or paste the file and ask Claude to publish it).
2. Allow the Webull tools when the page asks.
3. Optional: install the artifact as a desktop app from Claude, so it can run all day and keep recording.

## Bring your own data

Outside Claude, plug in your own data subscription from Webull or any other brokerage or data vendor. You need your own API keys and a small proxy server that holds them.

1. Copy `.env.example` to `.env` and fill in your keys. `.env` is gitignored.
2. Run a proxy that answers `POST /<tool>` for the nine read-only tools listed in `providers/provider.example.js`, calls your broker's API with the keys from `.env`, and replies with the payload shapes documented there. The account tools are optional.
3. Copy `providers/provider.example.js` to `providers/provider.js` and replace the `PROXY_URL` placeholder with your proxy's address.
4. Build and serve the page:

```powershell
cd providers
Get-Content -Encoding utf8 provider-header.html, ..\order-flow.html | Set-Content -Encoding utf8 page.html
python -m http.server 8765
```

Then open http://localhost:8765/page.html. Your proxy must allow requests from that origin (CORS).

Keys stay on the proxy, never in the page: anything in a browser page can be read by whoever opens it. The provider only forwards read tools, so the page still can't place orders.

## Testing without Webull

`test/mock.js` is a fake Webull connector with a deterministic random walk, a fake futures position and fake orders. To try the page offline:

```powershell
cd test
Get-Content -Encoding utf8 mock-header.html, ..\order-flow.html | Set-Content -Encoding utf8 test.html
python -m http.server 8765
```

Then open http://localhost:8765/test.html.

## Files

| File | What it is |
| --- | --- |
| `order-flow.html` | The whole app: HTML, CSS and JavaScript in one file |
| `test/mock.js` | Fake Webull connector for offline testing |
| `test/mock-header.html` | One line that loads `mock.js` ahead of the page |
| `providers/provider.example.js` | Bring-your-own-data provider template (forwards to your proxy) |
| `providers/provider-header.html` | One line that loads `provider.js` ahead of the page |
| `.env.example` | API key placeholders for Webull or another broker |
