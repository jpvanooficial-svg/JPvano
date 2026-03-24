import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import axios from "axios";
import dotenv from "dotenv";
import admin from "firebase-admin";
import fs from "fs";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Firebase Admin
const configPath = path.join(process.cwd(), "firebase-applet-config.json");
if (fs.existsSync(configPath)) {
  const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
  admin.initializeApp({
    projectId: firebaseConfig.projectId,
  });
} else {
  console.warn("Firebase Admin não inicializado: firebase-applet-config.json não encontrado.");
}

const db = admin.firestore();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "JPvano API is running" });
  });

  // --- MAGALU OAUTH INTEGRATION ---
  app.get("/api/magalu/auth-url", (req, res) => {
    console.log("Recebida requisição para /api/magalu/auth-url");
    const clientId = process.env.MAGALU_CLIENT_ID;
    const clientSecret = process.env.MAGALU_CLIENT_SECRET;
    const apiKey = process.env.MAGALU_API_KEY;
    const appUrl = process.env.APP_URL;
    
    if (!clientId || !clientSecret || !apiKey || !appUrl) {
      console.warn("Magalu não configurado corretamente no ambiente");
      const missing = [];
      if (!clientId) missing.push("MAGALU_CLIENT_ID");
      if (!clientSecret) missing.push("MAGALU_CLIENT_SECRET");
      if (!apiKey) missing.push("MAGALU_API_KEY");
      if (!appUrl) missing.push("APP_URL");
      
      return res.json({ 
        url: "#", 
        configured: false, 
        error: `Variáveis de ambiente não configuradas: ${missing.join(", ")}` 
      });
    }

    const redirectUri = `${appUrl}/api/magalu/callback`;
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "products.read products.write orders.read orders.write",
      api_key: apiKey
    });

    const authUrl = `https://api.integracommerce.com.br/v1/oauth/authorize?${params.toString()}`;
    res.json({ url: authUrl, configured: true });
  });

  app.get("/api/magalu/callback", async (req, res) => {
    const { code } = req.query;
    if (!code) return res.status(400).send("Código não fornecido pelo Magalu");

    try {
      const clientId = process.env.MAGALU_CLIENT_ID;
      const clientSecret = process.env.MAGALU_CLIENT_SECRET;
      const redirectUri = `${process.env.APP_URL}/api/magalu/callback`;

      console.log("Trocando código por token no Magalu (IntegraCommerce)...");
      const response = await axios.post("https://api.integracommerce.com.br/v1/oauth/token", 
        new URLSearchParams({
          grant_type: "authorization_code",
          code: code.toString(),
          client_id: clientId!,
          client_secret: clientSecret!,
          redirect_uri: redirectUri
        }).toString(),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded"
          }
        }
      );

      const tokens = response.data;
      console.log("Tokens Magalu recebidos:", tokens);

      res.send(`
        <html>
          <body style="font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #f5f5f5;">
            <div style="text-align: center; padding: 2rem; background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <h2 style="color: #0086ff;">Magalu Conectado!</h2>
              <p>Sua conta do Magazine Luiza foi vinculada com sucesso.</p>
              <script>
                if (window.opener) {
                  window.opener.postMessage({ type: 'MAGALU_AUTH_SUCCESS', tokens: ${JSON.stringify(tokens)} }, '*');
                  setTimeout(() => window.close(), 2000);
                }
              </script>
            </div>
          </body>
        </html>
      `);
    } catch (error) {
      console.error("Erro no Token Exchange do Magalu:", error);
      res.status(500).send("Erro ao trocar código por token no Magalu");
    }
  });

  // --- MAGALU API HELPER ---
const magaluApi = axios.create({
  baseURL: "https://api.integracommerce.com.br/v1",
  headers: {
    "X-API-Key": process.env.MAGALU_API_KEY || "",
    "Content-Type": "application/json"
  }
});

// --- MAGALU AUTOMATION ROUTES ---

  // Webhook for order updates
  app.post("/api/magalu/webhook", async (req, res) => {
    const event = req.body;
    console.log("Recebido Webhook do Magalu:", event);

    try {
      if (event.type === "ORDER_UPDATE") {
        const orderData = event.data;
        const orderRef = db.collection("orders").doc(`magalu_${orderData.id}`);
        
        await orderRef.set({
          magaluOrderId: orderData.id,
          status: orderData.status, // Map Magalu status to our status
          total: orderData.total,
          items: orderData.items,
          source: "magalu",
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        }, { merge: true });

        console.log(`Pedido ${orderData.id} atualizado via Webhook.`);
      }
      res.status(200).send("OK");
    } catch (error) {
      console.error("Erro ao processar Webhook do Magalu:", error);
      res.status(500).send("Error");
    }
  });

  // Manual sync for orders
  app.post("/api/magalu/sync-orders", async (req, res) => {
    try {
      console.log("Sincronizando pedidos do Magalu (Direto API)...");
      const response = await magaluApi.get("/orders");

      const magaluOrders = response.data.orders || [];
      const batch = db.batch();

      for (const order of magaluOrders) {
        const orderRef = db.collection("orders").doc(`magalu_${order.id}`);
        batch.set(orderRef, {
          magaluOrderId: order.id,
          status: order.status,
          total: order.total,
          items: order.items,
          source: "magalu",
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        }, { merge: true });
      }

      await batch.commit();
      res.json({ success: true, count: magaluOrders.length });
    } catch (error: any) {
      console.error("Erro ao sincronizar pedidos do Magalu:", error.response?.data || error.message);
      res.status(500).json({ error: "Erro na sincronização" });
    }
  });

  // Import product from Magalu
  app.post("/api/magalu/import-product/:id", async (req, res) => {
    const { id } = req.params;

    try {
      console.log(`Importando produto ${id} do Magalu (Direto API)...`);
      const response = await magaluApi.get(`/products/${id}`);
      const productData = response.data;

      // Add to Firestore
      const productRef = db.collection("products").doc(`magalu_${id}`);
      await productRef.set({
        title: productData.title,
        description: productData.description,
        price: productData.price,
        images: productData.images,
        category: productData.category,
        stock: productData.stock,
        source: "magalu",
        externalId: id,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });

      res.json({ success: true, product: productData });
    } catch (error: any) {
      console.error("Erro ao importar produto do Magalu:", error.response?.data || error.message);
      res.status(500).json({ error: "Erro ao importar produto do Magalu" });
    }
  });

  // Create order in Magalu
  app.post("/api/magalu/create-order", async (req, res) => {
    const { orderData } = req.body;

    try {
      console.log("Enviando pedido para o Magalu (Direto API)...");
      const response = await magaluApi.post("/orders", orderData);

      res.json({ success: true, magaluOrderId: response.data.id });
    } catch (error: any) {
      console.error("Erro ao enviar pedido para o Magalu:", error.response?.data || error.message);
      res.status(500).json({ error: "Erro ao enviar pedido para o Magalu" });
    }
  });

  // Sync inventory
  app.post("/api/magalu/sync-inventory", async (req, res) => {
    const { productId, stock } = req.body;

    try {
      console.log(`Sincronizando estoque do produto ${productId} no Magalu (Direto API)...`);
      await magaluApi.put(`/products/${productId}/inventory`, { quantity: stock });

      res.json({ success: true });
    } catch (error: any) {
      console.error("Erro ao sincronizar estoque no Magalu:", error.response?.data || error.message);
      res.status(500).json({ error: "Erro na sincronização de estoque" });
    }
  });

  app.get("/api/magalu/user-info", async (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1];

    try {
      console.log("Buscando info do usuário no Magalu...");
      
      // Use the provided token if available, otherwise fallback to API key
      const headers: any = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      } else {
        headers["X-API-Key"] = process.env.MAGALU_API_KEY || "";
      }

      const response = await axios.get("https://api.integracommerce.com.br/v1/seller/me", { headers });
      res.json(response.data);
    } catch (error: any) {
      console.error("Erro ao buscar info do usuário no Magalu:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { error: "Erro interno" });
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
