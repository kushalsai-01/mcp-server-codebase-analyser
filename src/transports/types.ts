import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export interface TransportAdapter {
  start(serverFactory: () => McpServer): Promise<void>;
  stop(): Promise<void>;
}
