# TradeEngine

Autonomous US equities day trading bot. Runs 24/7 on Railway, scans 24 stocks and sector ETFs for technical analysis signals, executes bracket orders through Alpaca, enforces strict risk controls, and delivers real-time alerts and commands via Telegram.

---

## Architecture

Single-file Python application (`tradeengine.py`) with no web server. All scheduling is handled by APScheduler running in-process. Trade history and daily statistics are persisted to SQLite (or PostgreSQL via `DATABASE_URL`).

```
TradeEngine
├── AlpacaClient      — REST + Market Data API wrapper
├── SignalEngine      — Technical indicators & strategy logic
├── MarketScanner     — Iterates watchlist, collects signals
├── RiskManager       — 7 non-negotiable risk rules
├── Trader            — Order execution & position sync
├── TelegramNotifier  — Alerts + command interface
└── Database          — SQLAlchemy ORM (trades, daily_stats)
```

---

## Trading Strategies

### 1. Trend Continuation
EMA 9/21 crossover with RSI momentum confirmation. Scores up to 8 points based on: crossover direction, RSI zone (50–70 long / 30–50 short), price vs EMA-50, volume surge (>1.2× 20-bar average), and price vs VWAP.

### 2. Opening Range Breakout (ORB)
Uses the first 30 minutes of trading (6 × 5-min bars) to define the opening range. Triggers on a confirmed breakout above the high or below the low, with volume and RSI confirmation. Active 09:30–10:00 ET.

### 3. VWAP Fade
Mean-reversion entry when price is extended more than 1.5% from VWAP and RSI is overbought (>70) or oversold (<30). Targets a return to VWAP. Higher deviation and more extreme RSI readings increase the score.

---

## Risk Management — 7 Non-Negotiable Rules

| # | Rule | Default |
|---|------|---------|
| 1 | Daily loss limit — halt all trading | 2% of equity |
| 2 | Maximum concurrent open positions | 6 |
| 3 | Maximum total portfolio exposure | 60% of equity |
| 4 | Maximum single position size | 20% of equity |
| 5 | Maximum risk per trade (stop × qty) | 1% of equity |
| 6 | No trading outside NYSE market hours | enforced |
| 7 | Regime filter — no longs in bear, no shorts in bull | enforced |

Position sizing is calculated so that the distance from entry to stop-loss multiplied by quantity equals exactly `MAX_TRADE_RISK_PCT` of equity, then capped by `MAX_POSITION_PCT`.

---

## Schedule

| Time (ET) | Job |
|-----------|-----|
| 09:00 | Daily reset — record starting equity, detect regime, send morning brief |
| 09:30–15:45 | Intraday scan every `SCAN_INTERVAL_MINUTES` (default 5 min) |
| 15:45 | End-of-day close — flatten all positions, record daily stats |
| Every 30s | Telegram command poll |
| Every 60s | Position sync — detect stop/target fills, update DB |

---

## Watchlist

24 symbols scanned on every cycle:

**Mega-cap tech:** AAPL, MSFT, NVDA, GOOGL, AMZN, META, TSLA  
**Financials:** JPM, BAC, GS  
**Healthcare:** UNH, JNJ  
**Energy:** XOM, CVX  
**Consumer:** HD, WMT, COST  
**Industrials:** CAT, BA  
**Semiconductors:** AMD, INTC, QCOM  
**Sector ETFs:** SPY, QQQ

---

## Railway Deployment

### 1. Fork / connect the repository

Connect this repository to a new Railway service. Railway will auto-detect the Dockerfile.

### 2. Set environment variables

In the Railway service dashboard → **Variables**, add at minimum:

```
ALPACA_API_KEY=<your key>
ALPACA_SECRET_KEY=<your secret>
```

See `.env.example` for the full list of optional variables.

### 3. Persistent storage (recommended)

Attach a Railway Volume mounted at `/app` so that `tradeengine.db` and `tradeengine.log` survive redeploys:

```
Mount path: /app
```

### 4. Deploy

Push to `main` — Railway builds the Docker image and starts the container. The bot will send a startup message to Telegram (if configured) and begin scanning at the next scheduled interval.

### 5. Switch to live trading

When you are ready to trade real money, update `ALPACA_BASE_URL`:

```
ALPACA_BASE_URL=https://api.alpaca.markets
```

> ⚠️ The bot defaults to Alpaca's **paper trading** endpoint. Always validate behaviour on paper before going live.

---

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `ALPACA_API_KEY` | ✅ | — | Alpaca API key |
| `ALPACA_SECRET_KEY` | ✅ | — | Alpaca secret key |
| `ALPACA_BASE_URL` | | `https://paper-api.alpaca.markets` | Trading endpoint |
| `ALPACA_DATA_URL` | | `https://data.alpaca.markets` | Market data endpoint |
| `TELEGRAM_BOT_TOKEN` | | — | Telegram bot token |
| `TELEGRAM_CHAT_ID` | | — | Telegram chat/user ID |
| `MAX_DAILY_LOSS_PCT` | | `2.0` | Daily loss halt threshold (%) |
| `MAX_TRADE_RISK_PCT` | | `1.0` | Max risk per trade (%) |
| `MAX_POSITION_PCT` | | `20.0` | Max single position size (%) |
| `MAX_TOTAL_EXPOSURE_PCT` | | `60.0` | Max total exposure (%) |
| `MAX_POSITIONS` | | `6` | Max concurrent positions |
| `SCAN_INTERVAL_MINUTES` | | `5` | Intraday scan frequency |
| `MIN_SIGNAL_SCORE` | | `5` | Minimum score for Telegram alert |
| `AUTO_EXECUTE_SCORE` | | `8` | Minimum score for auto-execution |
| `DATABASE_URL` | | `sqlite:///tradeengine.db` | SQLAlchemy database URL |
| `LOG_LEVEL` | | `INFO` | Logging verbosity |

---

## Telegram Commands

Send these commands to your bot at any time:

| Command | Description |
|---------|-------------|
| `/status` | Account equity, buying power, open positions, daily P&L, regime |
| `/positions` | List all open positions with unrealised P&L |
| `/scan` | Trigger an immediate market scan |
| `/closeall` | Close all positions and cancel all pending orders |
| `/stats` | Last 7 days of daily P&L and win/loss record |
| `/risk` | Current risk parameters and daily P&L |
| `/regime` | Current market regime (bull / bear / sideways) |
| `/pause` | Pause automated trading (scans continue, no orders placed) |
| `/resume` | Resume automated trading |

---

## Disclaimer

This software is provided for educational and research purposes. Algorithmic trading involves substantial risk of loss. Past performance of any strategy does not guarantee future results. Always test thoroughly on paper before deploying real capital. The authors accept no liability for financial losses.
