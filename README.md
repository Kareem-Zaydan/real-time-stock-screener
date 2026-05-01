# Real-Time Stock Screener

A production-grade front-end stock screener built with Next.js, React, TypeScript, Zustand, TanStack Table, TanStack Virtual, and Lightweight Charts.

This project was built for Project 1A: Front End Developer Real Time Stock Screener.

## Features

- 5,000+ stock records
- Virtualized table rendering
- Sub-200ms filter response target
- Advanced filters
  - Search
  - Sector
  - Min price
  - Max price
  - Min RSI
- Sortable columns
- Zustand state management
- Live price simulation
- Candlestick chart
- Technical indicators:
  - SMA 20
  - EMA 12
  - Bollinger Bands
  - RSI 14
  - Volume Profile
- Dark trading dashboard UI
- Separate real-data dashboard using Finnhub API

## Pages

### `/`

Real stock dashboard using Finnhub API.

### `/pro`

Production-style stock screener with 5,000+ simulated records, virtual scrolling, filters, charting, and benchmark display.

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Zustand
- TanStack Table
- TanStack Virtual
- Lightweight Charts
- Finnhub API

## Architecture

The project is separated into:

- `app/` — Next.js routes
- `components/` — reusable UI components
- `stores/` — Zustand global state
- `lib/` — mock data, indicators, API helpers
- `types/` — TypeScript types
- `hooks/` — custom hooks

## Performance

The Pro Screener uses virtual scrolling so only visible rows are rendered instead of all 5,000 records.

Filtering time is measured using `performance.now()` and shown directly in the UI.

Target:

```txt
Filter response time < 200ms