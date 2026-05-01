import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { randomUUID } from "node:crypto";
import { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { RuntimeConfig } from "../config/env.js";
import { Logger } from "../core/logger.js";
import { fail, ok, buildMeta } from "../core/result.js";
import { runWithTimeout } from "../core/timeouts.js";
import { analyzeCodebaseHealthTool } from "../tools/analyzeCodebaseHealth.js";
import { fetchSystemIncidentsTool } from "../tools/fetchSystemIncidents.js";
import { generateRemediationPlanTool } from "../tools/generateRemediationPlan.js";
import { NexusTool } from "../tools/types.js";

interface RegisterToolDeps {
  config: RuntimeConfig;
  logger: Logger;
}

const toolset: NexusTool<any, any>[] = [analyzeCodebaseHealthTool, fetchSystemIncidentsTool, generateRemediationPlanTool];

function toMcpResponse(payload: unknown, isError = false): CallToolResult {
  return {
    content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
    structuredContent: { payload },
    isError
  };
}

function registerOneTool(
  server: McpServer,
  tool: NexusTool<any, any>,
  deps: RegisterToolDeps
): void {
  server.registerTool(
    tool.name,
    {
      description: tool.description,
      inputSchema: tool.inputSchema,
      outputSchema: tool.outputSchema
    },
    async (args: Record<string, unknown>) => {
      const requestId = randomUUID();
      const startAt = Date.now();
      deps.logger.info("Tool execution started", { requestId, toolName: tool.name });

      try {
        const parsed = tool.inputSchema.parse(args);
        const result = await runWithTimeout(
          (signal) =>
            tool.execute(parsed, {
              logger: deps.logger,
              config: deps.config,
              requestId,
              signal
            }),
          deps.config.TOOL_TIMEOUT_MS,
          { toolName: tool.name }
        );

        const validatedOutput = tool.outputSchema.parse(result);
        const envelope = ok(`Tool '${tool.name}' completed successfully.`, validatedOutput, buildMeta(tool.name, requestId, startAt));
        return toMcpResponse(envelope);
      } catch (error) {
        deps.logger.error("Tool execution failed", {
          requestId,
          toolName: tool.name,
          reason: error instanceof Error ? error.message : "unknown"
        });
        return toMcpResponse(fail(tool.name, requestId, startAt, error), true);
      }
    }
  );
}

export function registerTools(server: McpServer, deps: RegisterToolDeps): void {
  for (const tool of toolset) {
    registerOneTool(server, tool, deps);
  }
}
