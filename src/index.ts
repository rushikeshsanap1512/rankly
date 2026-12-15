import "dotenv/config";
import { createServer } from "node:http";
import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";
import listsRouter from "./routes/lists.js";
import itemsRouter from "./routes/items.js";
import { initSocket } from "./lib/socket.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRouter);
app.use("/lists", listsRouter);
app.use("/items", itemsRouter);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

const httpServer = createServer(app);
initSocket(httpServer);

const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});