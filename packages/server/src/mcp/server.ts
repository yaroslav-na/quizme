import type { Express } from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  authServerMetadataHandlerClerk,
  mcpAuthClerk,
  protectedResourceHandlerClerk,
  streamableHttpHandler,
} from "@clerk/mcp-tools/express";
import { registerQuizTools } from "./tools/quiz.tools.js";

function createMcpServer(): McpServer {
  const server = new McpServer({ name: "quizme-server", version: "0.0.1" });
  registerQuizTools(server);
  return server;
}

export function registerMcpRoutes(app: Express): void {
  app.get("/mcp", mcpAuthClerk, (req, res) => streamableHttpHandler(createMcpServer())(req, res));
  app.post("/mcp", mcpAuthClerk, (req, res) => streamableHttpHandler(createMcpServer())(req, res));
  app.get(
    "/.well-known/oauth-protected-resource/mcp",
    protectedResourceHandlerClerk({ scopes_supported: ["email", "profile"] }),
  );
  app.get("/.well-known/oauth-authorization-server", authServerMetadataHandlerClerk);
}
