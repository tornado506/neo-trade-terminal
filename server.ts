import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fetch from "node-fetch";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- Paper Trading State ---
  let paperWallet = {
    balance: 42580.42, // Initial from UI
    btcAmount: 0.1,
    orders: [] as any[],
  };

  let gridConfig = {
    symbol: "BTCUSDT",
    upperPrice: 70000,
    lowerPrice: 60000,
    gridCount: 10,
    isActive: false,
    initialPrice: 0,
  };

  let currentPrice = 0;
  let logs: string[] = [];

  // Helper to log actions
  const addLog = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString();
    logs.unshift(`[${timestamp}] ${msg}`);
    if (logs.length > 50) logs.pop();
    console.log(`[TRADING] ${msg}`);
  };

  // --- Trading Logic Simulation ---
  async function updateTrading() {
    try {
      const resp = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${gridConfig.symbol}`);
      const data = await resp.json() as { symbol: string; price: string };
      currentPrice = parseFloat(data.price);

      if (gridConfig.isActive) {
        // Simple Grid Logic Placeholder
        // In a real grid, we'd check against level boundaries
        // For simulation, let's just update the balance based on price movement
        const priceChangeRatio = currentPrice / (gridConfig.initialPrice || currentPrice);
        // This is a simplification: actual grid trading profit comes from 'buying low, selling high' at levels
        // but here we track valuation
      }
    } catch (e) {
      console.error("Fetch error:", e);
    }
  }

  // Poll every 5 seconds
  setInterval(updateTrading, 5000);

  // --- API Routes ---
  
  app.get("/api/status", (req, res) => {
    res.json({
      wallet: paperWallet,
      price: currentPrice,
      config: gridConfig,
      logs: logs
    });
  });

  app.post("/api/grid/toggle", (req, res) => {
    gridConfig.isActive = !gridConfig.isActive;
    if (gridConfig.isActive) {
      gridConfig.initialPrice = currentPrice;
      addLog(`Grid Trading Started for ${gridConfig.symbol} at $${currentPrice}`);
    } else {
      addLog(`Grid Trading Stopped.`);
    }
    res.json({ status: "ok", isActive: gridConfig.isActive });
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NEO_TRADE Server running at http://localhost:${PORT}`);
  });
}

startServer();
