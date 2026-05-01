import { z } from "zod";
import { LogLevel } from "../core/logger.js";

const envSchema = z.object({
  TRANSPORT: z.enum(["stdio", "sse"]).default("stdio"),
  PORT: z.coerce.number().int().positive().default(8080),
  HOST: z.string().default("0.0.0.0"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  TOOL_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120000).default(12000),
  TS_MORPH_MAX_FILES: z.coerce.number().int().min(50).max(10000).default(1200),
  TS_MORPH_MAX_DEPTH: z.coerce.number().int().min(1).max(100).default(20),
  INCIDENT_API_BASE_URL: z.string().default("https://mock-incidents.local"),
  INCIDENT_API_TIMEOUT_MS: z.coerce.number().int().min(200).max(30000).default(2500),
  INCIDENT_API_RETRIES: z.coerce.number().int().min(0).max(5).default(2),
  SSE_HEARTBEAT_MS: z.coerce.number().int().min(1000).max(60000).default(15000),
  SSE_SESSION_TTL_MS: z.coerce.number().int().min(10000).max(3600000).default(600000),
  AUTH_TOKEN: z.string().optional()
});

export type RuntimeConfig = z.infer<typeof envSchema> & { LOG_LEVEL: LogLevel };

export function loadConfig(): RuntimeConfig {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
  }
  return parsed.data;
}
