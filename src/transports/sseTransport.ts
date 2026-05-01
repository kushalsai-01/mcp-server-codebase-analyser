import { createServer, Server as HttpServer } from "node:http";
import express from "express";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { RuntimeConfig } from "../config/env.js";
import { Logger } from "../core/logger.js";
import { TransportAdapter } from "./types.js";

interface Session {
  server: McpServer;
  transport: SSEServerTransport;
  updatedAt: number;
}

export class SseTransportAdapter implements TransportAdapter {
  private readonly app = express();
  private readonly sessions = new Map<string, Session>();
  private httpServer?: HttpServer;
  private heartbeatTimer?: NodeJS.Timeout;

  constructor(
    private readonly config: RuntimeConfig,
    private readonly logger: Logger
  ) {}

  async start(serverFactory: () => McpServer): Promise<void> {
    this.app.use(express.json({ limit: "1mb" }));
    this.app.use((req, res, next) => {
      if (!this.config.AUTH_TOKEN) {
        next();
        return;
      }
      const authHeader = req.headers.authorization;
      if (authHeader !== `Bearer ${this.config.AUTH_TOKEN}`) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }
      next();
    });

    this.app.get("/events", async (_req, res) => {
      const server = serverFactory();

      const transport = new SSEServerTransport("/messages", res);
      await server.connect(transport);

      const sessionId = transport.sessionId;
      this.sessions.set(sessionId, { server, transport, updatedAt: Date.now() });
      this.logger.info("SSE client connected", { sessionId });

      res.on("close", async () => {
        await this.closeSession(sessionId);
      });
    });

    this.app.post("/messages", async (req, res) => {
      const sessionId = String(req.query.sessionId ?? "");
      const session = this.sessions.get(sessionId);
      if (!session) {
        res.status(404).json({ error: "Session not found" });
        return;
      }

      session.updatedAt = Date.now();
      await session.transport.handlePostMessage(req, res, req.body);
    });

    this.httpServer = createServer(this.app);
    await new Promise<void>((resolve) => {
      this.httpServer?.listen(this.config.PORT, this.config.HOST, resolve);
    });

    this.startSessionSweeper();
    this.logger.info("SSE transport started", { host: this.config.HOST, port: this.config.PORT });
  }

  async stop(): Promise<void> {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
    }

    for (const sessionId of this.sessions.keys()) {
      await this.closeSession(sessionId);
    }

    await new Promise<void>((resolve, reject) => {
      if (!this.httpServer) {
        resolve();
        return;
      }
      this.httpServer.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });

    this.logger.info("SSE transport stopped");
  }

  private startSessionSweeper(): void {
    this.heartbeatTimer = setInterval(async () => {
      const cutoff = Date.now() - this.config.SSE_SESSION_TTL_MS;
      const stale = [...this.sessions.entries()].filter(([, session]) => session.updatedAt < cutoff);
      for (const [sessionId] of stale) {
        await this.closeSession(sessionId);
      }
    }, this.config.SSE_HEARTBEAT_MS);
  }

  private async closeSession(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return;
    }
    this.sessions.delete(sessionId);
    await session.transport.close();
    await session.server.close();
    this.logger.info("SSE client disconnected", { sessionId });
  }
}
