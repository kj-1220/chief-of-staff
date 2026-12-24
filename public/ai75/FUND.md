# Fund operations • the 08:30 decision brief

Build a local, read-only prototype for the COO of a fictional $3 billion fund. Three strategies, two prime brokers, one administrator, USD equities and ETFs. Give an operator four connected views in a small Python app with DuckDB and Parquet or the existing equivalent. Use a 36-month seeded simulation, hand-checked edge cases and no confidential records. This is an operations demonstration. No alpha model, trading, cash movement, official NAV calculation, accounting entry or external message is in scope.

**What a user should see at 08:30 New York time**

- **Morning brief.** The earliest cash breach with deadline, a blocked P&L sign-off, disputed fees, verified credits and missing feeds. Show a distinct owner and one concrete next step per row.
- **Product control.** Drill from signed and gross discrepancies to account, position, mark, fill, fee and source revision. A late correction changes a later replay while preserving the original.
- **Treasury.** Follow rate accruals and cash by time, account and currency. Show actual payment events separately from accruals, forecasts and unsettled obligations.
- **Case review.** Display two source records side by side, the governing clause, computed evidence, a draft explanation and a human disposition. Capture reviewer, time, edits and reason.

## A single set of records

Use a fixed small universe. A seed ledger creates holdings, fills, prices, cash movements, fees, borrowings, dated notices and margin calls. Generate the four source views independently from those events. Inject defects in copies after writing the clean ledger. Retain the economic timestamp, availability timestamp, account, instrument, currency, source ID, revision and original file hash. Store the simulation truth and expected cases outside the application, feature joins and retrieval index. A missing feed makes the corresponding check incomplete.

Use a trade-date position and separate settlement payable/receivable. Daily trading P&L in this simplified example is prior quantity × mark change + sum of signed fill quantities × (close − fill price) − transaction fees. Track financing accrual separately. Show price, quantity, fill, fee, financing and unassigned residual. Check the bridge ties to the total difference. A $5,105 settlement extinguishes a $5,105 payable. It cannot create an additional P&L loss. Exclude dividends, splits, taxes, FX and derivatives from this exercise. Preserve a visible unsupported state for out-of-scope events.

## Three hand-checked cases

**Valuation.** A 10,000-share long moves from $49 to $52 internally versus $50 at the administrator. Internal P&L is $30,000, external P&L $10,000, signed break +$20,000. Show both marks as observed at 08:30. An independent closing quote and a corrected administrator file arriving at 09:15 can explain and clear the break after review. Before those records exist, call it an unresolved price difference. Never assume which side is stale from the amounts alone.

**Financing.** Create a fictional base clause PB-A §4, account 01, spread 115 bp. Signed amendment A1 §2 replaces that spread with 95 bp on a specified effective date. Same synthetic reference fixing on both sides. Ignore compounding for the fixture. The invoice still charges 115 bp on $90m. Expected excess for a full 30-day ACT/360 interval is $90m × (115−95)/10,000 × 30/360 = $15,000. With 15 affected days, $7,500. Move to a daily ledger for balance changes, partial periods and governing nonbusiness-day rules. Stop on a missing required rate. Two copies of an invoice create one case. A unique matched $6k credit leaves $9k unresolved in the full-period example.

**Cash.** The times below are illustrative New York timestamps. Carry balances forward. Use only unrestricted and operationally available funds. A second broker’s surplus cannot cover the first until a permitted transfer has arrived.

| Time | Available event | Baseline cash | If receipt arrives at 16:00 |
|---|---|---:|---:|
| 08:30 | Opening | $12m | $12m |
| 09:00 | Expected receipt | $16m | $12m |
| 10:00 | Pay settlement | $10m | $6m |
| 12:00 | Redemption | $5m | $1m |
| 14:00 | Collateral call | −$3m | −$7m |
| 16:00 | Late receipt if applicable | −$3m | −$3m |

A $2m floor means a $5m baseline gap at 14:00. In the late case the floor is first breached at noon and the peak gap is $9m at 14:00. Both close $5m short of the floor. If the receipt slips to tomorrow, today's closing gap is $9m. Display first breach time, peak need, closing need and next available liquidity separately. Treat negative projected cash as an unmet funding need. Never assume an overdraft facility.

## The quantitative experiment

At simulated close t, reconstruct known next-day net outflow K from files available by t. Outflows are positive. Define y as realized next-day net outflow minus K. Keep the signed residual for estimation. If K=$8m and actual=$10m, y=$2m. If the buffer estimate is $1m the 0.90 pinball loss is $0.9m. An estimate of $3m incurs $0.1m. Compute loss on raw quantiles using 0.90 × positive shortfall + 0.10 × excess. Display max(0, forecast) as the incremental buffer. Do not add known redemptions twice.

- Use the last 60 observable outcomes for the benchmark. Define the empirical percentile convention and warm-up. Fit a regularized 0.90 quantile regression, testing calendar, lagged residual variability, settlement volume and known flows one family at a time. Look at missingness, zero inflation and month-end before fitting. Document how the generator might favor a method.
- Months 1–24 support development. On each expanding validation month in 25–30 fit only on available labels. Use the same dates, carry reporting lags and freeze features and the rule. A proposed rule is lower mean validation loss, improvement in at least four of six months and no worse worst shortfall. If it fails keep the benchmark. Open months 31–36 once and publish the comparison even if the result reverses. Do not tune on those six months.
- Report counts, pinball loss, empirical coverage, average surplus, mean and maximum uncovered amount, month-end results and sensitivity to a different simulation seed. The next-day closing model does not cover intraday timing. Keep the five-day event schedule and missing-receipt stress separate. A synthetic backtest supports a method demonstration only.

## A finance-specific RAG test

For “Why are we disputing $15k?” read the eligible invoice lines and daily calculation by case ID. Restrict agreements to permitted fund, account, broker, currency, effective days, signed status and available version. Resolve explicit amendment precedence before semantic search. Search within that set for the debit rate and day-count paragraphs, preserving parent agreement, page, section and revision. If terms are ambiguous, withhold the rate conclusion. Never embed the hidden case key.

Example accepted draft for the fictional full-month case —

> Invoice INV-01 used 115 bp. Signed amendment A1 §2 sets 95 bp for account 01. The daily calculation CALC-01 shows a $15,000 difference over 30 days. No credit appears in the reviewed cash ledger. Treasury should check the statement with the broker.

Require clause, invoice, calculation and credit status as distinct evidence. Return only allowed case fields, evidence IDs, unresolved questions and proposed human owner. Keep numerical text populated by the ledger. An eligible citation can still be misleading, so check each sentence and suppress the writer if its output fails. Revoke cached results when access or a source changes.

**Twelve development cases.** Test a clean day, stale price pending confirmation, corrected price, offsetting breaks, full-period excess, mid-period repricing, repeated invoice, partial credit, early receipt, late receipt, broker mismatch and unsigned amendment. The last two must withhold a rate determination. For the eight new cases, create two different supported variants in each of valuation, financing and cash, plus two independent missing-authority cases. Keep their amounts and dates unseen until the test. A valid release needs six exact, cited answers and two correct refusals. Failure means reviewed templates or human-only decisions. No assessment results are assumed.

## Twenty minutes with the COO

- **0–4 minutes.** Start with the cash timeline. Change receipt time and show the first breach and peak. State who needs to act and by when.
- **4–8 minutes.** Reproduce the original P&L difference, show why approval is blocked and replay the correction.
- **8–12 minutes.** Walk from invoice to clause to accrual. Submit a duplicate in the test harness and show why no second case appears.
- **12–16 minutes.** Show the forecast versus baseline, the worst miss and where the model should stay silent.
- **16–20 minutes.** Remove a required clause, show a refusal and read the reviewer log. Close with demo timings and what real parallel testing would be needed. Three observations are descriptive. A dispute is never booked as savings.

**If time is tight.** Preserve these three decisions, source drilldowns, forecast comparison, access tests and one signed replay. Reduce universe size and visual polish. Use a simple local table before building additional services. Real prime broker connectivity, external deployment and automated financial execution are outside the plan.

## Research anchors and limits

- A [public financing amendment filed with the SEC](https://www.sec.gov/Archives/edgar/data/806628/000119312523059802/d418762dex99k19.htm) illustrates an explicit replacement of a debit rate in Appendix B. That document replaces 1M LIBOR + 85 bp with SOFR + 95 bp. Its terms are separate from the invented same-benchmark 115 versus 95 bp exercise.
- The [New York Fed’s reference-rate methodology](https://www.newyorkfed.org/markets/reference-rates/additional-information-about-reference-rates) motivates recording publication and revision times. The example fixes are synthetic. Use the actual agreement to determine any future contractual convention.
- The [Financial Stability Board’s margin and collateral report](https://www.fsb.org/uploads/P101224-1.pdf#page=34) motivates the cash timing and stress scenarios. The dollar floor and deadlines here are illustrative.
- [Scikit-learn’s time-series example](https://scikit-learn.org/stable/auto_examples/applications/plot_time_series_lagged_features.html) illustrates temporal evaluation and quantiles. It supplies no evidence of real fund performance.
