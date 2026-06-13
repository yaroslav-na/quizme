import path from "node:path";
import { existsSync } from "node:fs";
import cors from "cors";
import express from "express";
import { clerkMiddleware } from "@clerk/express";
import { errorHandler } from "./middleware/error.js";
import { attemptRouter } from "./modules/attempt/attempt.router.js";
import { quizRouter } from "./modules/quiz/quiz.router.js";
import { registerMcpRoutes } from "./mcp/server.js";

export function createApp() {
  const app = express();

  app.use(cors({ exposedHeaders: ["WWW-Authenticate"] }));
  app.use(clerkMiddleware());
  app.use(express.json());

  app.use("/api/quizzes", quizRouter);
  app.use("/api/quizzes", attemptRouter);

  registerMcpRoutes(app);

  serveClient(app);

  app.use(errorHandler);

  return app;
}

// Serve the built SPA when it sits next to the bundle (production). The client
// uses real URLs, so any non-API/MCP GET falls back to index.html for
// client-side routing. Skipped in dev, where the public dir doesn't exist and
// the client is served by Vite.
function serveClient(app: express.Express) {
  const publicDir = path.join(import.meta.dirname, "public");
  if (!existsSync(publicDir)) return;

  app.use(express.static(publicDir));

  app.get(/^(?!\/(?:api|mcp|\.well-known)\b).*/, (_req, res) => {
    res.sendFile(path.join(publicDir, "index.html"));
  });
}
