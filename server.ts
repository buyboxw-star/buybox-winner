import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Trendyol Proxy Middleware
  app.all("/api/trendyol/*", async (req, res) => {
    const { sellerId, apiKey, apiSecret, isTestMode } = req.headers;
    const targetPath = req.params[0];
    const baseUrl = isTestMode === 'true' 
      ? 'https://stageapi.trendyol.com/sapigw' 
      : 'https://api.trendyol.com/sapigw';

    const authHeader = `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString('base64')}`;

    try {
      const response = await axios({
        method: req.method,
        url: `${baseUrl}/${targetPath}`,
        headers: {
          'Authorization': authHeader,
          'User-Agent': `${sellerId} - Self-Service`,
          'Content-Type': 'application/json'
        },
        params: req.query,
        data: req.body
      });
      res.status(response.status).json(response.data);
    } catch (error: any) {
      console.error("Trendyol Proxy Error:", error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { message: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
