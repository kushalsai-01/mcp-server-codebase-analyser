import { RuntimeConfig } from "../config/env.js";
import { Logger } from "../core/logger.js";
import { SseTransportAdapter } from "./sseTransport.js";
import { StdioTransportAdapter } from "./stdioTransport.js";
import { TransportAdapter } from "./types.js";

export function createTransport(config: RuntimeConfig, logger: Logger): TransportAdapter {
  if (config.TRANSPORT === "sse") {
    return new SseTransportAdapter(config, logger);
  }
  return new StdioTransportAdapter(logger);
}
