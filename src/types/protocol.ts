export type ToolErrorCode =
  | "VALIDATION_ERROR"
  | "TOOL_TIMEOUT"
  | "DEPENDENCY_FAILURE"
  | "UPSTREAM_UNAVAILABLE"
  | "INTERNAL_TOOL_ERROR";

export interface ToolMeta {
  requestId: string;
  toolName: string;
  durationMs: number;
  timestamp: string;
}

export interface ToolErrorBody {
  code: ToolErrorCode;
  message: string;
  details?: Record<string, unknown>;
  retryable: boolean;
  suggestedAction?: string;
}

export interface ToolSuccessEnvelope<T> {
  status: "ok";
  summary: string;
  data: T;
  meta: ToolMeta;
}

export interface ToolErrorEnvelope {
  status: "error";
  error: ToolErrorBody;
  meta: ToolMeta;
}

export type ToolEnvelope<T> = ToolSuccessEnvelope<T> | ToolErrorEnvelope;
