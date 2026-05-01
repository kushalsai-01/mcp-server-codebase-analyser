import { NexusTool } from "./types.js";
import { analyzeCodebaseHealthInputSchema, analyzeCodebaseHealthOutputSchema } from "./schemas.js";
import { analyzeRepositoryHealth } from "../services/repoAnalyzer.js";
import { AppError } from "../core/errors.js";

export const analyzeCodebaseHealthTool: NexusTool<
  typeof analyzeCodebaseHealthInputSchema,
  typeof analyzeCodebaseHealthOutputSchema
> = {
  name: "analyze_codebase_health",
  description:
    "Analyzes repository health using ts-morph and reports large files, missing function types, and potential circular dependencies.",
  inputSchema: analyzeCodebaseHealthInputSchema,
  outputSchema: analyzeCodebaseHealthOutputSchema,
  async execute(input, context) {
    try {
      return await analyzeRepositoryHealth(input, context.config.TS_MORPH_MAX_DEPTH);
    } catch (error) {
      throw new AppError({
        code: "DEPENDENCY_FAILURE",
        message: "ts-morph analysis failed.",
        retryable: true,
        details: { reason: error instanceof Error ? error.message : "unknown" },
        suggestedAction: "Reduce maxFiles or validate the repository path."
      });
    }
  }
};
