import { mapUnknownError } from "./errors.js";
import { ToolEnvelope, ToolMeta } from "../types/protocol.js";

export function buildMeta(toolName: string, requestId: string, startAt: number): ToolMeta {
  return {
    requestId,
    toolName,
    durationMs: Date.now() - startAt,
    timestamp: new Date().toISOString()
  };
}

export function ok<T>(summary: string, data: T, meta: ToolMeta): ToolEnvelope<T> {
  return { status: "ok", summary, data, meta };
}

export function fail(toolName: string, requestId: string, startAt: number, error: unknown): ToolEnvelope<never> {
  return {
    status: "error",
    error: mapUnknownError(error),
    meta: buildMeta(toolName, requestId, startAt)
  };
}
