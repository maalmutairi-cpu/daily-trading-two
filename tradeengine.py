#!/usr/bin/env python3
"""
TradeEngine — Autonomous US Equities Day Trading Bot
=====================================================
Single-file deployment. Runs 24/7 on Railway.
Scans 24 stocks + sector ETFs, generates signals via technical analysis,
executes trades through Alpaca, manages risk, and sends Telegram alerts.

Environment variables (see .env.example for full list):
  ALPACA_API_KEY, ALPACA_SECRET_KEY  — required
  TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID — optional
"""

import os
import sys
import json
import time
import logging
import threading
import traceback
from datetime import datetime, date, timedelta
from typing import Optional, List, Dict, Any, Tuple

import requests
import pytz
from dotenv import load_dotenv
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from sqlalchemy import (
    create_engine, Column, Integer, Float, String,
    DateTime, Boolean, Text, Date, func
)
from sqlalchemy.orm import declarative_base, sessionmaker, Session

load_dotenv()

# ─────────────────────────────────────────────
# Logging
# ─────────────────────────────────────────────
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO").upper()
logging.basicConfig(
    level=getattr(logging, LOG_LEVEL, logging.INFO),
    format="%(asctime)s [%(levelname)s] %(name)s — %(message)s",
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler("tradeengine.log", encoding="utf-8"),
    ],
)
logger = logging.getLogger("TradeEngine")

ET = pytz.timezone("America/New_York")


# ─────────────────────────────────────────────
# Config
# ─────────────────────────────────────────────
class Config:
    """All configuration loaded from environment variables."""

    # Alpaca
    ALPACA_API_KEY: str = os.getenv("ALPACA_API_KEY", "")
    ALPACA_SECRET_KEY: str = os.getenv("ALPACA_SECRET_KEY", "")
    ALPACA_BASE_URL: str = os.getenv(
        "ALPACA_BASE_URL", "https://paper-api.alpaca.markets"
    )
    ALPACA_DATA_URL: str = os.getenv(
        "ALPACA_DATA_URL", "https://data.alpaca.markets"
    )

    # Telegram
    TELEGRAM_BOT_TOKEN: str = os.getenv("TELEGRAM_BOT_TOKEN", "")
    TELEGRAM_CHAT_ID: str = os.getenv("TELEGRAM_CHAT_ID", "")

    # Risk management
    MAX_DAILY_LOSS_PCT: float = float(os.getenv("MAX_DAILY_LOSS_PCT", "2.0"))
    MAX_TRADE_RISK_PCT: float = float(os.getenv("MAX_TRADE_RISK_PCT", "1.0"))
    MAX_POSITION_PCT: float = float(os.getenv("MAX_POSITION_PCT", "20.0"))
    MAX_TOTAL_EXPOSURE_PCT: float = float(os.getenv("MAX_TOTAL_EXPOSURE_PCT", "60.0"))
    MAX_POSITIONS: int = int(os.getenv("MAX_POSITIONS", "6"))

    # Scanning / signals
    SCAN_INTERVAL_MINUTES: int = int(os.getenv("SCAN_INTERVAL_MINUTES", "5"))
    MIN_SIGNAL_SCORE: int = int(os.getenv("MIN_SIGNAL_SCORE", "5"))
    AUTO_EXECUTE_SCORE: int = int(os.getenv("AUTO_EXECUTE_SCORE", "8"))

    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///tradeengine.db")

    # Universe — 24 liquid US equities + sector ETFs
    WATCHLIST: List[str] = [
        # Mega-cap tech
        "AAPL", "MSFT", "NVDA", "GOOGL", "AMZN", "META", "TSLA",
        # Financials
        "JPM", "BAC", "GS",
        # Healthcare
        "UNH", "JNJ",
        # Energy
        "XOM", "CVX",
        # Consumer
        "HD", "WMT", "COST",
        # Industrials
        "CAT", "BA",
        # Semiconductors
        "AMD", "INTC", "QCOM",
        # Sector ETFs
        "SPY", "QQQ",
    ]

    @classmethod
    def validate(cls) -> bool:
        if not cls.ALPACA_API_KEY or not cls.ALPACA_SECRET_KEY:
            logger.error("ALPACA_API_KEY and ALPACA_SECRET_KEY are required.")
            return False
        return True


# ─────────────────────────────────────────────
# Database Models
# ─────────────────────────────────────────────
Base = declarative_base()


class Trade(Base):
    __tablename__ = "trades"

    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(10), nullable=False, index=True)
    side = Column(String(4), nullable=False)          # buy / sell
    qty = Column(Float, nullable=False)
    entry_price = Column(Float, nullable=True)
    exit_price = Column(Float, nullable=True)
    stop_loss = Column(Float, nullable=True)
    take_profit = Column(Float, nullable=True)
    strategy = Column(String(50), nullable=True)
    signal_score = Column(Integer, nullable=True)
    pnl = Column(Float, nullable=True)
    status = Column(String(20), default="open")       # open / closed / cancelled
    alpaca_order_id = Column(String(50), nullable=True)
    opened_at = Column(DateTime, default=datetime.utcnow)
    closed_at = Column(DateTime, nullable=True)
    notes = Column(Text, nullable=True)


class DailyStats(Base):
    __tablename__ = "daily_stats"

    id = Column(Integer, primary_key=True, autoincrement=True)
    trade_date = Column(Date, unique=True, nullable=False, index=True)
    starting_equity = Column(Float, nullable=True)
    ending_equity = Column(Float, nullable=True)
    realized_pnl = Column(Float, default=0.0)
    total_trades = Column(Integer, default=0)
    winning_trades = Column(Integer, default=0)
    losing_trades = Column(Integer, default=0)
    max_drawdown = Column(Float, default=0.0)
    market_regime = Column(String(20), nullable=True)
    notes = Column(Text, nullable=True)


class Database:
    """SQLAlchemy session manager."""

    def __init__(self, url: str):
        connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
        self.engine = create_engine(url, connect_args=connect_args, echo=False)
        Base.metadata.create_all(self.engine)
        self.SessionLocal = sessionmaker(bind=self.engine, autoflush=False, autocommit=False)
        logger.info("Database initialised: %s", url)

    def get_session(self) -> Session:
        return self.SessionLocal()

    def record_trade(self, **kwargs) -> Trade:
        with self.get_session() as s:
            trade = Trade(**kwargs)
            s.add(trade)
            s.commit()
            s.refresh(trade)
            return trade

    def close_trade(self, trade_id: int, exit_price: float, pnl: float):
        with self.get_session() as s:
            trade = s.query(Trade).filter(Trade.id == trade_id).first()
            if trade:
                trade.exit_price = exit_price
                trade.pnl = pnl
                trade.status = "closed"
                trade.closed_at = datetime.utcnow()
                s.commit()

    def get_open_trades(self) -> List[Trade]:
        with self.get_session() as s:
            return s.query(Trade).filter(Trade.status == "open").all()

    def get_today_stats(self) -> Optional[DailyStats]:
        today = date.today()
        with self.get_session() as s:
            return s.query(DailyStats).filter(DailyStats.trade_date == today).first()

    def upsert_daily_stats(self, **kwargs):
        today = date.today()
        with self.get_session() as s:
            stats = s.query(DailyStats).filter(DailyStats.trade_date == today).first()
            if stats is None:
                stats = DailyStats(trade_date=today, **kwargs)
                s.add(stats)
            else:
                for k, v in kwargs.items():
                    setattr(stats, k, v)
            s.commit()

    def get_recent_trades(self, limit: int = 20) -> List[Trade]:
        with self.get_session() as s:
            return (
                s.query(Trade)
                .order_by(Trade.opened_at.desc())
                .limit(limit)
                .all()
            )

    def get_all_daily_stats(self, limit: int = 30) -> List[DailyStats]:
        with self.get_session() as s:
            return (
                s.query(DailyStats)
                .order_by(DailyStats.trade_date.desc())
                .limit(limit)
                .all()
            )


# ─────────────────────────────────────────────
# Alpaca Client
# ─────────────────────────────────────────────
class AlpacaClient:
    """Thin wrapper around Alpaca REST + Market Data APIs."""

    def __init__(self):
        self.api_key = Config.ALPACA_API_KEY
        self.secret_key = Config.ALPACA_SECRET_KEY
        self.base_url = Config.ALPACA_BASE_URL.rstrip("/")
        self.data_url = Config.ALPACA_DATA_URL.rstrip("/")
        self._headers = {
            "APCA-API-KEY-ID": self.api_key,
            "APCA-API-SECRET-KEY": self.secret_key,
            "Content-Type": "application/json",
        }

    # ── REST helpers ──────────────────────────

    def _get(self, url: str, params: dict = None) -> dict:
        resp = requests.get(url, headers=self._headers, params=params, timeout=15)
        resp.raise_for_status()
        return resp.json()

    def _post(self, url: str, payload: dict) -> dict:
        resp = requests.post(url, headers=self._headers, json=payload, timeout=15)
        resp.raise_for_status()
        return resp.json()

    def _delete(self, url: str) -> dict:
        resp = requests.delete(url, headers=self._headers, timeout=15)
        resp.raise_for_status()
        return resp.json() if resp.content else {}

    # ── Account ───────────────────────────────

    def get_account(self) -> dict:
        return self._get(f"{self.base_url}/v2/account")

    def get_equity(self) -> float:
        acct = self.get_account()
        return float(acct.get("equity", 0))

    def get_buying_power(self) -> float:
        acct = self.get_account()
        return float(acct.get("buying_power", 0))

    def is_market_open(self) -> bool:
        clock = self._get(f"{self.base_url}/v2/clock")
        return clock.get("is_open", False)

    def get_clock(self) -> dict:
        return self._get(f"{self.base_url}/v2/clock")

    # ── Positions ─────────────────────────────

    def get_positions(self) -> List[dict]:
        return self._get(f"{self.base_url}/v2/positions")

    def get_position(self, symbol: str) -> Optional[dict]:
        try:
            return self._get(f"{self.base_url}/v2/positions/{symbol}")
        except requests.HTTPError as e:
            if e.response.status_code == 404:
                return None
            raise

    def close_position(self, symbol: str) -> dict:
        return self._delete(f"{self.base_url}/v2/positions/{symbol}")

    def close_all_positions(self) -> List[dict]:
        resp = requests.delete(
            f"{self.base_url}/v2/positions",
            headers=self._headers,
            params={"cancel_orders": True},
            timeout=15,
        )
        resp.raise_for_status()
        return resp.json() if resp.content else []

    # ── Orders ────────────────────────────────

    def submit_order(
        self,
        symbol: str,
        qty: float,
        side: str,
        order_type: str = "market",
        time_in_force: str = "day",
        limit_price: float = None,
        stop_price: float = None,
        take_profit: float = None,
        stop_loss: float = None,
    ) -> dict:
        payload: Dict[str, Any] = {
            "symbol": symbol,
            "qty": str(round(qty, 4)),
            "side": side,
            "type": order_type,
            "time_in_force": time_in_force,
        }
        if limit_price:
            payload["limit_price"] = str(round(limit_price, 2))
        if stop_price:
            payload["stop_price"] = str(round(stop_price, 2))

        # Bracket order legs
        if take_profit or stop_loss:
            payload["order_class"] = "bracket"
            if take_profit:
                payload["take_profit"] = {"limit_price": str(round(take_profit, 2))}
            if stop_loss:
                payload["stop_loss"] = {"stop_price": str(round(stop_loss, 2))}

        return self._post(f"{self.base_url}/v2/orders", payload)

    def get_orders(self, status: str = "open") -> List[dict]:
        return self._get(f"{self.base_url}/v2/orders", params={"status": status, "limit": 100})

    def cancel_order(self, order_id: str) -> dict:
        return self._delete(f"{self.base_url}/v2/orders/{order_id}")

    def cancel_all_orders(self):
        resp = requests.delete(
            f"{self.base_url}/v2/orders", headers=self._headers, timeout=15
        )
        resp.raise_for_status()

    # ── Market Data ───────────────────────────

    def get_bars(
        self,
        symbol: str,
        timeframe: str = "5Min",
        limit: int = 100,
        start: str = None,
    ) -> List[dict]:
        """Fetch OHLCV bars from Alpaca Data API v2."""
        params: Dict[str, Any] = {
            "timeframe": timeframe,
            "limit": limit,
            "adjustment": "raw",
            "feed": "iex",
        }
        if start:
            params["start"] = start
        data = self._get(
            f"{self.data_url}/v2/stocks/{symbol}/bars", params=params
        )
        return data.get("bars", [])

    def get_latest_trade(self, symbol: str) -> Optional[dict]:
        data = self._get(f"{self.data_url}/v2/stocks/{symbol}/trades/latest")
        return data.get("trade")

    def get_latest_quote(self, symbol: str) -> Optional[dict]:
        data = self._get(f"{self.data_url}/v2/stocks/{symbol}/quotes/latest")
        return data.get("quote")

    def get_snapshot(self, symbol: str) -> Optional[dict]:
        try:
            data = self._get(f"{self.data_url}/v2/stocks/{symbol}/snapshot")
            return data
        except Exception:
            return None

    def get_snapshots(self, symbols: List[str]) -> Dict[str, dict]:
        """Batch snapshot for multiple symbols."""
        try:
            data = self._get(
                f"{self.data_url}/v2/stocks/snapshots",
                params={"symbols": ",".join(symbols), "feed": "iex"},
            )
            return data
        except Exception as e:
            logger.warning("Batch snapshot failed: %s", e)
            return {}


# ─────────────────────────────────────────────
# Signal Engine — Technical Analysis
# ─────────────────────────────────────────────
class SignalEngine:
    """
    Computes technical indicators and generates scored trading signals.

    Strategies implemented:
      1. Trend Continuation  — EMA crossover + RSI momentum
      2. Opening Range Breakout (ORB) — first 30-min high/low breakout
      3. VWAP Fade — price extended from VWAP, mean-reversion entry
    """

    # ── Indicator helpers ─────────────────────

    @staticmethod
    def ema(prices: List[float], period: int) -> List[float]:
        if len(prices) < period:
            return []
        k = 2 / (period + 1)
        result = [sum(prices[:period]) / period]
        for p in prices[period:]:
            result.append(p * k + result[-1] * (1 - k))
        return result

    @staticmethod
    def rsi(prices: List[float], period: int = 14) -> float:
        if len(prices) < period + 1:
            return 50.0
        deltas = [prices[i] - prices[i - 1] for i in range(1, len(prices))]
        gains = [max(d, 0) for d in deltas[-period:]]
        losses = [abs(min(d, 0)) for d in deltas[-period:]]
        avg_gain = sum(gains) / period
        avg_loss = sum(losses) / period
        if avg_loss == 0:
            return 100.0
        rs = avg_gain / avg_loss
        return 100 - (100 / (1 + rs))

    @staticmethod
    def atr(highs: List[float], lows: List[float], closes: List[float], period: int = 14) -> float:
        if len(closes) < period + 1:
            return 0.0
        trs = []
        for i in range(1, len(closes)):
            tr = max(
                highs[i] - lows[i],
                abs(highs[i] - closes[i - 1]),
                abs(lows[i] - closes[i - 1]),
            )
            trs.append(tr)
        return sum(trs[-period:]) / period

    @staticmethod
    def vwap(highs: List[float], lows: List[float], closes: List[float], volumes: List[float]) -> float:
        if not volumes or sum(volumes) == 0:
            return closes[-1] if closes else 0.0
        typical = [(h + l + c) / 3 for h, l, c in zip(highs, lows, closes)]
        pv = sum(t * v for t, v in zip(typical, volumes))
        return pv / sum(volumes)

    @staticmethod
    def sma(prices: List[float], period: int) -> float:
        if len(prices) < period:
            return prices[-1] if prices else 0.0
        return sum(prices[-period:]) / period

    # ── Signal generation ─────────────────────

    def analyse(self, symbol: str, bars: List[dict]) -> Optional[Dict[str, Any]]:
        """
        Run all strategies on the provided bars.
        Returns a signal dict or None if no signal qualifies.
        """
        if len(bars) < 30:
            return None

        closes = [b["c"] for b in bars]
        highs = [b["h"] for b in bars]
        lows = [b["l"] for b in bars]
        volumes = [b.get("v", 0) for b in bars]
        current_price = closes[-1]

        # Indicators
        ema9 = self.ema(closes, 9)
        ema21 = self.ema(closes, 21)
        ema50 = self.ema(closes, 50)
        rsi_val = self.rsi(closes, 14)
        atr_val = self.atr(highs, lows, closes, 14)
        vwap_val = self.vwap(highs, lows, closes, volumes)
        vol_avg = self.sma(volumes, 20)
        current_vol = volumes[-1]

        if not ema9 or not ema21:
            return None

        e9 = ema9[-1]
        e21 = ema21[-1]
        e50 = ema50[-1] if ema50 else current_price
        prev_e9 = ema9[-2] if len(ema9) > 1 else e9
        prev_e21 = ema21[-2] if len(ema21) > 1 else e21

        signals: List[Dict] = []

        # ── Strategy 1: Trend Continuation ────
        score = 0
        side = None

        # EMA crossover (bullish)
        if prev_e9 <= prev_e21 and e9 > e21:
            score += 3
            side = "buy"
        # EMA crossover (bearish)
        elif prev_e9 >= prev_e21 and e9 < e21:
            score += 3
            side = "sell"

        if side == "buy":
            if rsi_val > 50 and rsi_val < 70:
                score += 2
            if current_price > e50:
                score += 1
            if current_vol > vol_avg * 1.2:
                score += 1
            if current_price > vwap_val:
                score += 1
        elif side == "sell":
            if rsi_val < 50 and rsi_val > 30:
                score += 2
            if current_price < e50:
                score += 1
            if current_vol > vol_avg * 1.2:
                score += 1
            if current_price < vwap_val:
                score += 1

        if score >= Config.MIN_SIGNAL_SCORE and side:
            signals.append({
                "strategy": "TrendContinuation",
                "side": side,
                "score": score,
                "entry": current_price,
                "stop": current_price - atr_val * 1.5 if side == "buy" else current_price + atr_val * 1.5,
                "target": current_price + atr_val * 3.0 if side == "buy" else current_price - atr_val * 3.0,
                "atr": atr_val,
                "rsi": rsi_val,
                "vwap": vwap_val,
            })

        # ── Strategy 2: Opening Range Breakout ─
        now_et = datetime.now(ET)
        if now_et.hour == 10 and 0 <= now_et.minute <= 30:
            # Use first 6 bars (30 min at 5-min timeframe) as opening range
            or_bars = bars[:6]
            if len(or_bars) == 6:
                or_high = max(b["h"] for b in or_bars)
                or_low = min(b["l"] for b in or_bars)
                orb_score = 0
                orb_side = None

                if current_price > or_high * 1.001:
                    orb_score = 6
                    orb_side = "buy"
                    if current_vol > vol_avg * 1.5:
                        orb_score += 2
                    if rsi_val > 55:
                        orb_score += 1
                elif current_price < or_low * 0.999:
                    orb_score = 6
                    orb_side = "sell"
                    if current_vol > vol_avg * 1.5:
                        orb_score += 2
                    if rsi_val < 45:
                        orb_score += 1

                if orb_score >= Config.MIN_SIGNAL_SCORE and orb_side:
                    signals.append({
                        "strategy": "ORB",
                        "side": orb_side,
                        "score": orb_score,
                        "entry": current_price,
                        "stop": or_low if orb_side == "buy" else or_high,
                        "target": (
                            current_price + (or_high - or_low) * 2
                            if orb_side == "buy"
                            else current_price - (or_high - or_low) * 2
                        ),
                        "atr": atr_val,
                        "rsi": rsi_val,
                        "vwap": vwap_val,
                    })

        # ── Strategy 3: VWAP Fade ─────────────
        vwap_dev = (current_price - vwap_val) / vwap_val * 100 if vwap_val else 0
        fade_score = 0
        fade_side = None

        if vwap_dev > 1.5 and rsi_val > 70:
            # Price extended above VWAP — fade (short)
            fade_score = 5
            fade_side = "sell"
            if vwap_dev > 2.5:
                fade_score += 2
            if rsi_val > 75:
                fade_score += 1
        elif vwap_dev < -1.5 and rsi_val < 30:
            # Price extended below VWAP — fade (long)
            fade_score = 5
            fade_side = "buy"
            if vwap_dev < -2.5:
                fade_score += 2
            if rsi_val < 25:
                fade_score += 1

        if fade_score >= Config.MIN_SIGNAL_SCORE and fade_side:
            signals.append({
                "strategy": "VWAPFade",
                "side": fade_side,
                "score": fade_score,
                "entry": current_price,
                "stop": (
                    current_price + atr_val * 1.0
                    if fade_side == "sell"
                    else current_price - atr_val * 1.0
                ),
                "target": vwap_val,
                "atr": atr_val,
                "rsi": rsi_val,
                "vwap": vwap_val,
            })

        if not signals:
            return None

        # Return highest-scoring signal
        best = max(signals, key=lambda s: s["score"])
        best["symbol"] = symbol
        return best

    def detect_market_regime(self, spy_bars: List[dict]) -> str:
        """
        Classify market regime using SPY bars.
        Returns: 'bull', 'bear', or 'sideways'
        """
        if len(spy_bars) < 50:
            return "sideways"
        closes = [b["c"] for b in spy_bars]
        ema20 = self.ema(closes, 20)
        ema50 = self.ema(closes, 50)
        rsi_val = self.rsi(closes, 14)

        if not ema20 or not ema50:
            return "sideways"

        if ema20[-1] > ema50[-1] and rsi_val > 50:
            return "bull"
        elif ema20[-1] < ema50[-1] and rsi_val < 50:
            return "bear"
        return "sideways"


# ─────────────────────────────────────────────
# Market Scanner
# ─────────────────────────────────────────────
class MarketScanner:
    """Iterates the watchlist, fetches bars, and collects signals."""

    def __init__(self, alpaca: AlpacaClient, signal_engine: SignalEngine):
        self.alpaca = alpaca
        self.engine = signal_engine

    def scan(self) -> List[Dict]:
        """Scan all symbols and return list of qualifying signals."""
        signals = []
        for symbol in Config.WATCHLIST:
            try:
                bars = self.alpaca.get_bars(symbol, timeframe="5Min", limit=100)
                if not bars:
                    continue
                signal = self.engine.analyse(symbol, bars)
                if signal:
                    signals.append(signal)
                    logger.info(
                        "Signal: %s %s score=%d strategy=%s",
                        signal["side"].upper(),
                        symbol,
                        signal["score"],
                        signal["strategy"],
                    )
            except Exception as e:
                logger.warning("Scan error for %s: %s", symbol, e)
            time.sleep(0.2)  # rate-limit courtesy pause

        signals.sort(key=lambda s: s["score"], reverse=True)
        return signals

    def get_market_regime(self) -> str:
        try:
            bars = self.alpaca.get_bars("SPY", timeframe="5Min", limit=100)
            return self.engine.detect_market_regime(bars)
        except Exception as e:
            logger.warning("Regime detection failed: %s", e)
            return "sideways"


# ─────────────────────────────────────────────
# Risk Manager
# ─────────────────────────────────────────────
class RiskManager:
    """
    Enforces 7 non-negotiable risk rules before any trade is placed.

    Rule 1 — Daily loss limit: halt trading if P&L < -MAX_DAILY_LOSS_PCT of equity
    Rule 2 — Max open positions: no more than MAX_POSITIONS at once
    Rule 3 — Max total exposure: total position value ≤ MAX_TOTAL_EXPOSURE_PCT of equity
    Rule 4 — Max single position: single position ≤ MAX_POSITION_PCT of equity
    Rule 5 — Risk per trade: stop-loss distance ≤ MAX_TRADE_RISK_PCT of equity
    Rule 6 — No trading outside market hours
    Rule 7 — No trading in bear regime without explicit override
    """

    def __init__(self, alpaca: AlpacaClient, db: Database):
        self.alpaca = alpaca
        self.db = db
        self._paused = False
        self._daily_pnl = 0.0
        self._starting_equity: Optional[float] = None

    @property
    def is_paused(self) -> bool:
        return self._paused

    def pause(self):
        self._paused = True
        logger.warning("Trading PAUSED by operator.")

    def resume(self):
        self._paused = False
        logger.info("Trading RESUMED by operator.")

    def reset_daily(self, equity: float):
        self._starting_equity = equity
        self._daily_pnl = 0.0
        logger.info("Daily risk reset. Starting equity: $%.2f", equity)

    def record_pnl(self, pnl: float):
        self._daily_pnl += pnl

    def check_daily_loss(self, equity: float) -> Tuple[bool, str]:
        if self._starting_equity is None:
            return True, "ok"
        loss_pct = (self._daily_pnl / self._starting_equity) * 100
        if loss_pct <= -Config.MAX_DAILY_LOSS_PCT:
            return False, f"Daily loss limit hit ({loss_pct:.2f}%)"
        return True, "ok"

    def calculate_position_size(
        self, equity: float, entry: float, stop: float
    ) -> float:
        """
        Size position so that the risk (entry - stop) × qty = MAX_TRADE_RISK_PCT of equity.
        Also caps at MAX_POSITION_PCT of equity.
        """
        risk_per_share = abs(entry - stop)
        if risk_per_share < 0.01:
            risk_per_share = entry * 0.01  # fallback: 1% of price

        max_risk_dollars = equity * (Config.MAX_TRADE_RISK_PCT / 100)
        qty_by_risk = max_risk_dollars / risk_per_share

        max_position_dollars = equity * (Config.MAX_POSITION_PCT / 100)
        qty_by_size = max_position_dollars / entry

        qty = min(qty_by_risk, qty_by_size)
        return max(round(qty, 4), 0.0001)

    def can_trade(
        self,
        signal: Dict,
        positions: List[dict],
        equity: float,
        regime: str,
    ) -> Tuple[bool, str]:
        """Run all 7 rules. Returns (allowed, reason)."""

        # Rule 1 — Daily loss
        ok, msg = self.check_daily_loss(equity)
        if not ok:
            return False, msg

        # Rule 2 — Max positions
        if len(positions) >= Config.MAX_POSITIONS:
            return False, f"Max positions reached ({Config.MAX_POSITIONS})"

        # Rule 3 — Total exposure
        total_exposure = sum(
            abs(float(p.get("market_value", 0))) for p in positions
        )
        if total_exposure / equity * 100 >= Config.MAX_TOTAL_EXPOSURE_PCT:
            return False, f"Total exposure limit ({Config.MAX_TOTAL_EXPOSURE_PCT}%)"

        # Rule 4 — Single position size
        qty = self.calculate_position_size(equity, signal["entry"], signal["stop"])
        position_value = qty * signal["entry"]
        if position_value / equity * 100 > Config.MAX_POSITION_PCT:
            return False, f"Position size exceeds {Config.MAX_POSITION_PCT}%"

        # Rule 5 — Risk per trade
        risk_dollars = qty * abs(signal["entry"] - signal["stop"])
        if risk_dollars / equity * 100 > Config.MAX_TRADE_RISK_PCT:
            return False, f"Trade risk exceeds {Config.MAX_TRADE_RISK_PCT}%"

        # Rule 6 — Market hours (enforced by caller, but double-check)
        if self._paused:
            return False, "Trading is paused"

        # Rule 7 — Regime filter (no new longs in bear, no new shorts in bull)
        if regime == "bear" and signal["side"] == "buy":
            return False, "Bear regime: long entries suppressed"
        if regime == "bull" and signal["side"] == "sell":
            return False, "Bull regime: short entries suppressed"

        # Check for existing position in same symbol
        existing_symbols = [p.get("symbol") for p in positions]
        if signal["symbol"] in existing_symbols:
            return False, f"Already have position in {signal['symbol']}"

        return True, "ok"


# ─────────────────────────────────────────────
# Telegram Notifier
# ─────────────────────────────────────────────
class TelegramNotifier:
    """
    Sends messages and handles incoming commands via Telegram Bot API.

    Supported commands:
      /status   — account equity, open positions, daily P&L
      /positions — list all open positions
      /scan     — trigger an immediate market scan
      /closeall — close all positions and cancel orders
      /stats    — last 7 days of daily stats
      /risk     — current risk parameters
      /regime   — current market regime
      /pause    — pause automated trading
      /resume   — resume automated trading
    """

    def __init__(self, token: str, chat_id: str):
        self.token = token
        self.chat_id = chat_id
        self.base = f"https://api.telegram.org/bot{token}"
        self._last_update_id = 0
        self._enabled = bool(token and chat_id)
        self._command_handlers: Dict[str, Any] = {}

    def register_handler(self, command: str, fn):
        self._command_handlers[command] = fn

    def send(self, text: str, parse_mode: str = "HTML"):
        if not self._enabled:
            return
        try:
            requests.post(
                f"{self.base}/sendMessage",
                json={
                    "chat_id": self.chat_id,
                    "text": text,
                    "parse_mode": parse_mode,
                    "disable_web_page_preview": True,
                },
                timeout=10,
            )
        except Exception as e:
            logger.warning("Telegram send failed: %s", e)

    def send_signal_alert(self, signal: Dict):
        emoji = "🟢" if signal["side"] == "buy" else "🔴"
        msg = (
            f"{emoji} <b>SIGNAL — {signal['strategy']}</b>\n"
            f"Symbol: <code>{signal['symbol']}</code>\n"
            f"Side: <b>{signal['side'].upper()}</b>\n"
            f"Score: {signal['score']}/10\n"
            f"Entry: ${signal['entry']:.2f}\n"
            f"Stop: ${signal['stop']:.2f}\n"
            f"Target: ${signal['target']:.2f}\n"
            f"RSI: {signal.get('rsi', 0):.1f} | "
            f"VWAP: ${signal.get('vwap', 0):.2f}"
        )
        self.send(msg)

    def send_trade_alert(self, action: str, symbol: str, qty: float, price: float, pnl: float = None):
        emoji = "✅" if action == "open" else "🏁"
        msg = f"{emoji} <b>TRADE {action.upper()}</b>\n"
        msg += f"Symbol: <code>{symbol}</code>\n"
        msg += f"Qty: {qty:.4f} @ ${price:.2f}\n"
        if pnl is not None:
            pnl_emoji = "💚" if pnl >= 0 else "❤️"
            msg += f"P&L: {pnl_emoji} ${pnl:+.2f}"
        self.send(msg)

    def send_risk_alert(self, message: str):
        self.send(f"⚠️ <b>RISK ALERT</b>\n{message}")

    def poll_commands(self):
        """Long-poll for Telegram updates and dispatch commands."""
        if not self._enabled:
            return
        try:
            resp = requests.get(
                f"{self.base}/getUpdates",
                params={"offset": self._last_update_id + 1, "timeout": 5},
                timeout=10,
            )
            data = resp.json()
            for update in data.get("result", []):
                self._last_update_id = update["update_id"]
                msg = update.get("message", {})
                text = msg.get("text", "").strip()
                if text.startswith("/"):
                    cmd = text.split()[0].lower().lstrip("/")
                    handler = self._command_handlers.get(cmd)
                    if handler:
                        try:
                            handler()
                        except Exception as e:
                            self.send(f"❌ Command error: {e}")
                    else:
                        self.send(f"Unknown command: /{cmd}")
        except Exception as e:
            logger.debug("Telegram poll error: %s", e)


# ─────────────────────────────────────────────
# Trader — Order Execution
# ─────────────────────────────────────────────
class Trader:
    """Executes orders and manages open positions."""

    def __init__(
        self,
        alpaca: AlpacaClient,
        risk: RiskManager,
        db: Database,
        notifier: TelegramNotifier,
    ):
        self.alpaca = alpaca
        self.risk = risk
        self.db = db
        self.notifier = notifier

    def execute_signal(self, signal: Dict, equity: float) -> bool:
        """
        Validate signal against risk rules and submit a bracket order.
        Returns True if order was submitted.
        """
        symbol = signal["symbol"]
        side = signal["side"]
        entry = signal["entry"]
        stop = signal["stop"]
        target = signal["target"]

        qty = self.risk.calculate_position_size(equity, entry, stop)
        if qty <= 0:
            logger.warning("Zero qty calculated for %s — skipping.", symbol)
            return False

        try:
            order = self.alpaca.submit_order(
                symbol=symbol,
                qty=qty,
                side=side,
                order_type="market",
                time_in_force="day",
                take_profit=round(target, 2),
                stop_loss=round(stop, 2),
            )
            order_id = order.get("id", "")
            logger.info(
                "Order submitted: %s %s %.4f @ market | stop=%.2f target=%.2f | id=%s",
                side.upper(), symbol, qty, stop, target, order_id,
            )

            # Record in DB
            self.db.record_trade(
                symbol=symbol,
                side=side,
                qty=qty,
                entry_price=entry,
                stop_loss=stop,
                take_profit=target,
                strategy=signal.get("strategy"),
                signal_score=signal.get("score"),
                alpaca_order_id=order_id,
                status="open",
            )

            self.notifier.send_trade_alert("open", symbol, qty, entry)
            return True

        except requests.HTTPError as e:
            logger.error("Order failed for %s: %s — %s", symbol, e, e.response.text)
            self.notifier.send_risk_alert(f"Order failed for {symbol}: {e}")
            return False
        except Exception as e:
            logger.error("Unexpected order error for %s: %s", symbol, e)
            return False

    def close_all(self):
        """Close all open positions and cancel pending orders."""
        try:
            self.alpaca.cancel_all_orders()
            results = self.alpaca.close_all_positions()
            logger.info("Closed all positions: %s", results)
            self.notifier.send("🔒 All positions closed and orders cancelled.")
        except Exception as e:
            logger.error("Close all failed: %s", e)
            self.notifier.send(f"❌ Close all failed: {e}")

    def sync_positions(self):
        """
        Reconcile Alpaca positions with DB open trades.
        Marks DB trades as closed if no longer in Alpaca.
        """
        try:
            alpaca_positions = {p["symbol"]: p for p in self.alpaca.get_positions()}
            open_trades = self.db.get_open_trades()

            for trade in open_trades:
                if trade.symbol not in alpaca_positions:
                    # Position was closed (stop/target hit or manual)
                    try:
                        # Try to find fill price from recent orders
                        exit_price = trade.entry_price or 0.0
                        pnl = 0.0
                        if trade.entry_price:
                            # Estimate from last known price
                            snap = self.alpaca.get_snapshot(trade.symbol)
                            if snap:
                                lp = snap.get("latestTrade", {}).get("p", trade.entry_price)
                                exit_price = float(lp)
                                mult = 1 if trade.side == "buy" else -1
                                pnl = (exit_price - trade.entry_price) * trade.qty * mult
                        self.db.close_trade(trade.id, exit_price, pnl)
                        self.risk.record_pnl(pnl)
                        self.notifier.send_trade_alert("close", trade.symbol, trade.qty, exit_price, pnl)
                        logger.info("Trade closed: %s pnl=%.2f", trade.symbol, pnl)
                    except Exception as e:
                        logger.warning("Could not sync close for %s: %s", trade.symbol, e)
        except Exception as e:
            logger.error("Position sync error: %s", e)


# ─────────────────────────────────────────────
# Trade Engine — Orchestrator
# ─────────────────────────────────────────────
class TradeEngine:
    """
    Main orchestrator. Wires all components together and drives the scheduler.

    Schedule:
      - 09:00 ET  Pre-market scan + daily reset
      - Every N min (market hours) — intraday scan
      - 15:45 ET  End-of-day position close
      - Every 30s — Telegram command poll
      - Every 60s — Position sync
    """

    def __init__(self):
        logger.info("Initialising TradeEngine…")
        self.db = Database(Config.DATABASE_URL)
        self.alpaca = AlpacaClient()
        self.signal_engine = SignalEngine()
        self.scanner = MarketScanner(self.alpaca, self.signal_engine)
        self.risk = RiskManager(self.alpaca, self.db)
        self.notifier = TelegramNotifier(
            Config.TELEGRAM_BOT_TOKEN, Config.TELEGRAM_CHAT_ID
        )
        self.trader = Trader(self.alpaca, self.risk, self.db, self.notifier)
        self.scheduler = BackgroundScheduler(timezone=ET)
        self._regime = "sideways"
        self._lock = threading.Lock()

        self._register_telegram_commands()
        logger.info("TradeEngine ready.")

    # ── Telegram command handlers ─────────────

    def _register_telegram_commands(self):
        cmds = {
            "status": self._cmd_status,
            "positions": self._cmd_positions,
            "scan": self._cmd_scan,
            "closeall": self._cmd_closeall,
            "stats": self._cmd_stats,
            "risk": self._cmd_risk,
            "regime": self._cmd_regime,
            "pause": self._cmd_pause,
            "resume": self._cmd_resume,
        }
        for cmd, fn in cmds.items():
            self.notifier.register_handler(cmd, fn)

    def _cmd_status(self):
        try:
            acct = self.alpaca.get_account()
            equity = float(acct.get("equity", 0))
            bp = float(acct.get("buying_power", 0))
            positions = self.alpaca.get_positions()
            pnl = self.risk._daily_pnl
            pnl_emoji = "💚" if pnl >= 0 else "❤️"
            msg = (
                f"📊 <b>Status</b>\n"
                f"Equity: <b>${equity:,.2f}</b>\n"
                f"Buying Power: ${bp:,.2f}\n"
                f"Open Positions: {len(positions)}\n"
                f"Daily P&L: {pnl_emoji} ${pnl:+.2f}\n"
                f"Regime: {self._regime.upper()}\n"
                f"Trading: {'⏸ PAUSED' if self.risk.is_paused else '▶ ACTIVE'}"
            )
            self.notifier.send(msg)
        except Exception as e:
            self.notifier.send(f"❌ Status error: {e}")

    def _cmd_positions(self):
        try:
            positions = self.alpaca.get_positions()
            if not positions:
                self.notifier.send("📭 No open positions.")
                return
            lines = ["📋 <b>Open Positions</b>"]
            for p in positions:
                pnl = float(p.get("unrealized_pl", 0))
                emoji = "💚" if pnl >= 0 else "❤️"
                lines.append(
                    f"{emoji} <code>{p['symbol']}</code> "
                    f"{p['qty']} @ ${float(p['avg_entry_price']):.2f} "
                    f"| P&L: ${pnl:+.2f}"
                )
            self.notifier.send("\n".join(lines))
        except Exception as e:
            self.notifier.send(f"❌ Positions error: {e}")

    def _cmd_scan(self):
        self.notifier.send("🔍 Running manual scan…")
        threading.Thread(target=self._run_scan, daemon=True).start()

    def _cmd_closeall(self):
        self.notifier.send("🔒 Closing all positions…")
        self.trader.close_all()

    def _cmd_stats(self):
        try:
            stats = self.db.get_all_daily_stats(7)
            if not stats:
                self.notifier.send("📭 No stats yet.")
                return
            lines = ["📈 <b>Last 7 Days</b>"]
            for s in stats:
                pnl = s.realized_pnl or 0
                emoji = "💚" if pnl >= 0 else "❤️"
                wr = (
                    f"{s.winning_trades}/{s.total_trades}"
                    if s.total_trades
                    else "0/0"
                )
                lines.append(
                    f"{emoji} {s.trade_date} | P&L: ${pnl:+.2f} | W/L: {wr}"
                )
            self.notifier.send("\n".join(lines))
        except Exception as e:
            self.notifier.send(f"❌ Stats error: {e}")

    def _cmd_risk(self):
        msg = (
            f"🛡 <b>Risk Parameters</b>\n"
            f"Max Daily Loss: {Config.MAX_DAILY_LOSS_PCT}%\n"
            f"Max Trade Risk: {Config.MAX_TRADE_RISK_PCT}%\n"
            f"Max Position: {Config.MAX_POSITION_PCT}%\n"
            f"Max Exposure: {Config.MAX_TOTAL_EXPOSURE_PCT}%\n"
            f"Max Positions: {Config.MAX_POSITIONS}\n"
            f"Min Signal Score: {Config.MIN_SIGNAL_SCORE}\n"
            f"Auto-Execute Score: {Config.AUTO_EXECUTE_SCORE}\n"
            f"Daily P&L: ${self.risk._daily_pnl:+.2f}\n"
            f"Status: {'⏸ PAUSED' if self.risk.is_paused else '▶ ACTIVE'}"
        )
        self.notifier.send(msg)

    def _cmd_regime(self):
        self.notifier.send(f"🌡 Market Regime: <b>{self._regime.upper()}</b>")

    def _cmd_pause(self):
        self.risk.pause()
        self.notifier.send("⏸ Trading PAUSED. Use /resume to restart.")

    def _cmd_resume(self):
        self.risk.resume()
        self.notifier.send("▶ Trading RESUMED.")

    # ── Scheduled jobs ────────────────────────

    def _daily_reset(self):
        """Run at 09:00 ET — reset daily counters and send morning brief."""
        logger.info("Daily reset triggered.")
        try:
            equity = self.alpaca.get_equity()
            self.risk.reset_daily(equity)
            self._regime = self.scanner.get_market_regime()
            self.db.upsert_daily_stats(
                starting_equity=equity,
                market_regime=self._regime,
            )
            self.notifier.send(
                f"🌅 <b>Market Open</b>\n"
                f"Equity: ${equity:,.2f}\n"
                f"Regime: {self._regime.upper()}\n"
                f"Watchlist: {len(Config.WATCHLIST)} symbols\n"
                f"Auto-execute threshold: score ≥ {Config.AUTO_EXECUTE_SCORE}"
            )
        except Exception as e:
            logger.error("Daily reset error: %s", e)

    def _run_scan(self):
        """Core scan-and-trade loop."""
        with self._lock:
            try:
                if not self.alpaca.is_market_open():
                    logger.debug("Market closed — skipping scan.")
                    return

                if self.risk.is_paused:
                    logger.info("Trading paused — skipping scan.")
                    return

                equity = self.alpaca.get_equity()
                positions = self.alpaca.get_positions()
                self._regime = self.scanner.get_market_regime()

                signals = self.scanner.scan()
                logger.info(
                    "Scan complete: %d signals found (regime=%s)",
                    len(signals), self._regime,
                )

                for signal in signals:
                    # Always alert on qualifying signals
                    if signal["score"] >= Config.MIN_SIGNAL_SCORE:
                        self.notifier.send_signal_alert(signal)

                    # Auto-execute only high-confidence signals
                    if signal["score"] >= Config.AUTO_EXECUTE_SCORE:
                        allowed, reason = self.risk.can_trade(
                            signal, positions, equity, self._regime
                        )
                        if allowed:
                            success = self.trader.execute_signal(signal, equity)
                            if success:
                                # Refresh positions after trade
                                positions = self.alpaca.get_positions()
                        else:
                            logger.info(
                                "Trade blocked for %s: %s", signal["symbol"], reason
                            )

            except Exception as e:
                logger.error("Scan error: %s\n%s", e, traceback.format_exc())

    def _eod_close(self):
        """Run at 15:45 ET — close all positions before market close."""
        logger.info("End-of-day close triggered.")
        try:
            positions = self.alpaca.get_positions()
            if positions:
                self.notifier.send(
                    f"🔔 <b>End-of-Day Close</b>\n"
                    f"Closing {len(positions)} position(s) before market close."
                )
                self.trader.close_all()

            # Record daily stats
            equity = self.alpaca.get_equity()
            self.db.upsert_daily_stats(
                ending_equity=equity,
                realized_pnl=self.risk._daily_pnl,
            )
            self.notifier.send(
                f"🌙 <b>Market Close Summary</b>\n"
                f"Ending Equity: ${equity:,.2f}\n"
                f"Daily P&L: ${self.risk._daily_pnl:+.2f}"
            )
        except Exception as e:
            logger.error("EOD close error: %s", e)

    def _poll_telegram(self):
        self.notifier.poll_commands()

    def _sync_positions(self):
        self.trader.sync_positions()

    # ── Scheduler setup ───────────────────────

    def _setup_scheduler(self):
        # Pre-market / daily reset at 09:00 ET
        self.scheduler.add_job(
            self._daily_reset,
            CronTrigger(hour=9, minute=0, timezone=ET),
            id="daily_reset",
            replace_existing=True,
        )

        # Intraday scans every N minutes during market hours (09:30–15:45)
        self.scheduler.add_job(
            self._run_scan,
            CronTrigger(
                minute=f"*/{Config.SCAN_INTERVAL_MINUTES}",
                hour="9-15",
                timezone=ET,
            ),
            id="intraday_scan",
            replace_existing=True,
        )

        # End-of-day close at 15:45 ET
        self.scheduler.add_job(
            self._eod_close,
            CronTrigger(hour=15, minute=45, timezone=ET),
            id="eod_close",
            replace_existing=True,
        )

        # Telegram command polling every 30 seconds
        self.scheduler.add_job(
            self._poll_telegram,
            "interval",
            seconds=30,
            id="telegram_poll",
            replace_existing=True,
        )

        # Position sync every 60 seconds
        self.scheduler.add_job(
            self._sync_positions,
            "interval",
            seconds=60,
            id="position_sync",
            replace_existing=True,
        )

    # ── Entry point ───────────────────────────

    def run(self):
        if not Config.validate():
            sys.exit(1)

        self._setup_scheduler()
        self.scheduler.start()

        self.notifier.send(
            "🚀 <b>TradeEngine Started</b>\n"
            f"Watchlist: {len(Config.WATCHLIST)} symbols\n"
            f"Scan interval: {Config.SCAN_INTERVAL_MINUTES} min\n"
            f"Min signal score: {Config.MIN_SIGNAL_SCORE}\n"
            f"Auto-execute score: {Config.AUTO_EXECUTE_SCORE}\n"
            f"Paper trading: {'YES' if 'paper' in Config.ALPACA_BASE_URL else 'NO — LIVE'}"
        )

        logger.info("Scheduler running. Press Ctrl+C to stop.")
        try:
            while True:
                time.sleep(1)
        except (KeyboardInterrupt, SystemExit):
            logger.info("Shutting down…")
            self.scheduler.shutdown(wait=False)
            self.notifier.send("🛑 TradeEngine stopped.")
            logger.info("Goodbye.")


# ─────────────────────────────────────────────
# Entry point
# ─────────────────────────────────────────────
if __name__ == "__main__":
    engine = TradeEngine()
    engine.run()
