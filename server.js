"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const vite_1 = require("vite");
const path_1 = __importDefault(require("path"));
const axios_1 = __importDefault(require("axios"));
async function startServer() {
    const app = (0, express_1.default)();
    const PORT = 3000;
    app.use(express_1.default.json());
    // Trendyol Proxy Middleware
    app.all("/api/trendyol/*", async (req, res) => {
        const { sellerId, apiKey, apiSecret, isTestMode } = req.headers;
        const targetPath = req.params[0];
        const baseUrl = isTestMode === 'true'
            ? 'https://stageapi.trendyol.com/sapigw'
            : 'https://api.trendyol.com/sapigw';
        const authHeader = `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString('base64')}`;
        try {
            const response = await (0, axios_1.default)({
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
        }
        catch (error) {
            console.error("Trendyol Proxy Error:", error.message);
            res.status(error.response?.status || 500).json(error.response?.data || { message: error.message });
        }
    });
    // Vite middleware for development
    if (process.env.NODE_ENV !== "production") {
        const vite = await (0, vite_1.createServer)({
            server: { middlewareMode: true },
            appType: "spa",
        });
        app.use(vite.middlewares);
    }
    else {
        const distPath = path_1.default.join(process.cwd(), 'dist');
        app.use(express_1.default.static(distPath));
        app.get('*', (req, res) => {
            res.sendFile(path_1.default.join(distPath, 'index.html'));
        });
    }
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}
startServer();
