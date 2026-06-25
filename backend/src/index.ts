import express from "express";
import cors from "cors";
import { config } from "./config";
import { initDb } from "./db/index";
import { runMigrations } from "./db/migrate";
import { errorHandler } from "./middleware/errorHandler";

// ─── Route Modules ──────────────────────────────────────────────────

import authRouter from "./routes/auth";
import saveRouter from "./routes/save";
import prestigeRouter from "./routes/prestige";
import achievementsRouter from "./routes/achievements";
import leaderboardRouter from "./routes/leaderboard";
import settingsRouter from "./routes/settings";
import statsRouter from "./routes/stats";

// ─── App Setup ──────────────────────────────────────────────────────

const app = express();

// ─── Middleware ──────────────────────────────────────────────────────

app.use(
  cors({
    origin: config.allowedOrigins,
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// ─── Health Check (no DB dependency) ────────────────────────────────

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "UP" });
});

// ─── PUBLIC Routes (no auth) ────────────────────────────────────────

app.use("/api/auth", authRouter);
app.use("/api/leaderboard", leaderboardRouter);

// ─── PROTECTED Routes ───────────────────────────────────────────────
// Route files already apply requireAuth on each handler internally,
// so we mount them without a second auth layer.

app.use("/api/save", saveRouter);
app.use("/api/prestige", prestigeRouter);
app.use("/api/achievements", achievementsRouter);
app.use("/api", settingsRouter);
app.use("/api/me", statsRouter);

// ─── Error Handler (must be LAST) ───────────────────────────────────

app.use(errorHandler);

// ─── Initialise DB (async – sql.js WASM), Run Migrations & Start ───

async function startServer(): Promise<void> {
  await initDb();
  runMigrations();

  const PORT = config.port;

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on 0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

export default app;
