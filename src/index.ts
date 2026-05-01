import { loadConfig } from "./config/env.js";
import { Logger } from "./core/logger.js";
import { createMcpServer } from "./server/createMcpServer.js";
import { registerTools } from "./server/registerTools.js";
import { createTransport } from "./transports/transportFactory.js";

async function main(): Promise<void> {
  const config = loadConfig();
  const logger = new Logger(config.LOG_LEVEL);
  const transport = createTransport(config, logger);

  const serverFactory = () => {
    const server = createMcpServer();
    registerTools(server, { config, logger });
    return server;
  };

  await transport.start(serverFactory);
  logger.info("Nexus-Core started", { transport: config.TRANSPORT });

  const shutdown = async () => {
    logger.info("Shutdown signal received");
    await transport.stop();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : "Unknown startup error";
  process.stderr.write(`Failed to start Nexus-Core: ${message}\n`);
  process.exit(1);
});
