import { z } from "zod";
import { RuntimeConfig } from "../config/env.js";
import { Logger } from "../core/logger.js";

export interface ToolContext {
  logger: Logger;
  config: RuntimeConfig;
  requestId: string;
  signal: AbortSignal;
}

export interface NexusTool<TInput extends z.ZodTypeAny, TOutput extends z.ZodTypeAny> {
  name: string;
  description: string;
  inputSchema: TInput;
  outputSchema: TOutput;
  execute: (input: z.infer<TInput>, context: ToolContext) => Promise<z.infer<TOutput>>;
}
