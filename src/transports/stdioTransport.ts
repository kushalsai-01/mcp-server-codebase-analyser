import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { Logger } from "../core/logger.js";
import { TransportAdapter } from "./types.js";

export class StdioTransportAdapter implements TransportAdapter {
  private server?: McpServer;

  constructor(private readonly logger: Logger) {}

  async start(serverFactory: () => McpServer): Promise<void> {
    this.server = serverFactory();
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    this.logger.info("STDIO transport started");
  }

  async stop(): Promise<void> {
    if (this.server) {
      await this.server.close();
      this.logger.info("STDIO transport stopped");
    }
  }
}
