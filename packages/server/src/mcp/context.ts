// Extra context injected into MCP tool handlers by @clerk/mcp-tools.
// The actual shape is determined at runtime by the Clerk middleware.
export interface McpToolExtra {
  userId?: string
  [key: string]: unknown
}
