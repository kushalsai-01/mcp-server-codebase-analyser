import { ToolErrorBody, ToolErrorCode } from "../types/protocol.js";

export class AppError extends Error {
  public readonly code: ToolErrorCode;
  public readonly retryable: boolean;
  public readonly details?: Record<string, unknown>;
  public readonly suggestedAction?: string;

  constructor(params: {
    code: ToolErrorCode;
    message: string;
    retryable?: boolean;
    details?: Record<string, unknown>;
    suggestedAction?: string;
  }) {
    super(params.message);
    this.name = "AppError";
    this.code = params.code;
    this.retryable = params.retryable ?? false;
    this.details = params.details;
    this.suggestedAction = params.suggestedAction;
  }
}

export function mapUnknownError(error: unknown): ToolErrorBody {
  if (error instanceof AppError) {
    return {
      code: error.code,
      message: error.message,
      details: error.details,
      retryable: error.retryable,
      suggestedAction: error.suggestedAction
    };
  }

  if (error instanceof Error) {
    return {
      code: "INTERNAL_TOOL_ERROR",
      message: error.message,
      retryable: false
    };
  }

  return {
    code: "INTERNAL_TOOL_ERROR",
    message: "An unexpected error occurred.",
    retryable: false
  };
}
