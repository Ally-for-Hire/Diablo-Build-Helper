import "dotenv/config";
import express from "express";
import cors from "cors";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pool } from "./db";
import { loadBuildData } from "./loadData";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const distDir = resolve(rootDir, "dist");
const port = Number(process.env.API_PORT ?? 8787);

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", async (_request, response) => {
  try {
    await pool.query("select 1");
    response.json({ ok: true, database: "connected" });
  } catch (error) {
    response.status(500).json({
      ok: false,
      database: "unavailable",
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

app.get("/api/data", async (_request, response) => {
  try {
    response.json(await loadBuildData());
  } catch (error) {
    response.status(500).json({
      error: "Failed to load build data from Postgres.",
      detail: error instanceof Error ? error.message : String(error),
    });
  }
});

if (existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/.*/, (_request, response) => {
    response.sendFile(resolve(distDir, "index.html"));
  });
}

app.listen(port, "127.0.0.1", () => {
  console.log(`API server listening on http://127.0.0.1:${port}`);
});
