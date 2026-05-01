import { AppError } from "./errors.js";

export async function runWithTimeout<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
  context: { toolName: string }
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fn(controller.signal);
  } catch (error) {
    if (controller.signal.aborted) {
      throw new AppError({
        code: "TOOL_TIMEOUT",
        message: `Tool timed out after ${timeoutMs}ms.`,
        retryable: true,
        details: { toolName: context.toolName, timeoutMs },
        suggestedAction: "Retry with smaller scope or increase timeout."
      });
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
