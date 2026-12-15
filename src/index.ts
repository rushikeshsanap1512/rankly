import itemsRouter from "./routes/items.js";
import listsRouter from "./routes/lists.js";
import authRouter from "./routes/auth.js";
import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/auth", authRouter);
app.use("/lists", listsRouter);
app.use("/items", itemsRouter);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});