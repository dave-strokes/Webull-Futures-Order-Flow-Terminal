# Limitations

Most of these come from what Webull's connector can send. A few are design choices, and some are gaps that haven't been built yet.

## Market data

- **Shallow book.** Webull sends 10 price levels each side, about twice a second. You never see the full book or individual orders, so icebergs, spoofing and pulled-versus-filled size are only estimated. Bookmap-style tools see far more.
- **Delay.** Order flow runs about 0.5 to 1.5 s behind the exchange, and quotes about 2 to 4 s. These are estimates from the polling intervals, not measurements. Very fast markets can get ahead of the refresh. Missed stretches are counted in the status bar and marked red under the heatmap.
- **No order book history.** Webull doesn't keep past order books, so the heatmap is empty for any time the app wasn't open. It keeps data only back to the last 18:00 ET open, and anything older than 30 minutes is stored in coarser 10-second steps.
- **Stale levels.** When a price drops out of the 10-level window, the heatmap keeps drawing its last known size, dimmed, so it can be out of date.
- **Partial backfill.** If you open the page mid-session:
  - The volume profile is estimated from 1-minute bars (drawn in gray).
  - Cumulative delta only starts from when you opened the page.
  - The prior day's POC and value area are estimated from 5-minute bars.
- **Reads ES, you trade MES.** MES prices are converted using the current gap between the two contracts.
- **Limited markets.** Only CME index futures: S&P, Nasdaq, Dow and Russell.

## Your account

- **Live Futures account only.** It uses the first futures account it finds.
- **Paper account is invisible.** Webull's connector can't see paper accounts, so paper fills must be typed in by hand. Otherwise the trade setup panel thinks you're flat and never switches to Review Exit.
- **Slow updates.** Position and working orders refresh every 5 s and fills every 15 s, and the panel says "stale" after 20 s without a sync. The Webull app is always faster.
- **Coarse fills.** Webull gives one average price and the last fill time per order, not each partial fill. History only looks back to yesterday, because Webull drops fills when you ask for wider date ranges.
- **Read only, by design.** It can't place, change or cancel orders.

## Signals

- **Trade setup panel.** It's rules of thumb working from closed 5-minute candles, so it's up to 5 minutes behind on purpose. It shows only one setup at a time. It hasn't been backtested and doesn't track its own hit rate.
- **Flow bias.** Short-term direction is close to a coin flip, so judge it only by the hit rate it shows underneath, over many calls.
- **Mechanical labels.** Absorption, exhaustion, AMD and Wyckoff marks are pattern rules, not proof of what big traders are doing.
- **Not advice.** None of it is a signal to trade.

## Running it

- **Claude only, for now.** It needs Claude with the Webull connector. Opened as a plain web page, it shows nothing. The bring-your-own-data option (see the README) needs a proxy server you write yourself; none is included.
- **Must stay open to record.** It keeps recording while minimized, but closing it leaves gaps.
- **One computer.** Recorded data is saved in that app's browser storage only. It doesn't sync between devices, and clearing browser data erases it.
- **Connector problems stop it.** If Claude is down or your Webull connection expires, the data stops until you reconnect.

## The code

- **One big file.** Everything is one ~260 KB HTML file, which is hard for others to work on.
- **Thin tests.** Only the data provider and the setup grading have tests. The heatmap, footprint and structure logic have none.
- **Webull wording.** With another broker's data, the error messages still say "Webull".
