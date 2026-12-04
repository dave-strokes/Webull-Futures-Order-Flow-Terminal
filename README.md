# Order Flow Terminal

An order flow trading terminal for CME index futures, built as a single HTML page that runs inside [Claude](https://claude.ai) as an artifact. It reads market data and your account through Claude's Webull connector.

**Read only.** The page can't place, change or cancel orders. It only calls Webull's market data tools and the read-only account tools (account list, positions, open orders, order history).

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
- A Webull account with US futures market data.

Opened as a plain web page, it only shows "Live data only works when this page is open in Claude with your Webull connector."

## Running it

1. In Claude, ask it to publish `order-flow.html` as an artifact (or paste the file and ask Claude to publish it).
2. Allow the Webull tools when the page asks.
3. Optional: install the artifact as a desktop app from Claude, so it can run all day and keep recording.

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
