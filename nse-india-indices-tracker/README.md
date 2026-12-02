# NSE India Indices & Market Analytics Tracker

A comprehensive dashboard for monitoring the Indian stock market, focusing on NSE indices, stock data, option chains, and institutional holdings. This platform integrates real-time market data with AI-powered analytics for a unified market overview.

## 🚀 Features

- **Market Overview**: Real-time snapshots of popular stocks, NIFTY indices, and overall market sentiment.
- **Indices Explorer**: Detailed breakdown of NIFTY 50 constituents, including sector weightings and factsheets.
- **Stock & Candlestick Screener**: Powerful filtering for individual stocks with visual charting capabilities.
- **Option Chain Viewer**: Dedicated viewer for NIFTY option chains, helping traders monitor premiums and liquidity.
- **AI Market Analyst**: Powered by **Google Gemini**, this feature provides context-aware market commentary by analyzing current indices, option chains, and market status.
- **Institutional Tracking**: Track FII/DII activity and upcoming corporate actions at a glance.
- **Mutual Funds Explorer**: Access and explore various mutual fund schemes.
- **Persistent Watchlist**: Track your favorite stocks with a watchlist that persists across sessions using local storage.

## 🛠 Tech Stack

- **Frontend**: React, Vite, Tailwind CSS
- **Visualization**: Recharts, D3.js
- **Backend**: Node.js (Express)
- **AI**: Google Gemini API
- **Language**: TypeScript

## ⚙️ Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) installed on your machine.
- A [Google Gemini API Key](https://aistudio.google.com/) for the AI Analyst features.

### Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd nse-india-indices-tracker
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   Create a `.env.local` file in the root directory and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173` (or the port specified in your terminal).

## 📂 Project Structure

- `src/components`: Reusable UI components (Navbar, MarketOverview, etc.).
- `src/data`: Mock data for indices, stocks, and corporate actions.
- `src/types`: Shared TypeScript types for market data.
- `server.ts`: Express server handling API endpoints for market data and AI integration.

## 📜 License
This project is open-source. Feel free to contribute!
