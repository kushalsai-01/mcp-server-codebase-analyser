import { NexusTool } from "./types.js";
import { generateRemediationPlanInputSchema, generateRemediationPlanOutputSchema } from "./schemas.js";
import { buildRemediationPlan } from "../services/remediationEngine.js";

export const generateRemediationPlanTool: NexusTool<
  typeof generateRemediationPlanInputSchema,
  typeof generateRemediationPlanOutputSchema
> = {
  name: "generate_remediation_plan",
  description:
    "Generates deterministic root-cause analysis and actionable remediation steps from an incident payload and source file content.",
  inputSchema: generateRemediationPlanInputSchema,
  outputSchema: generateRemediationPlanOutputSchema,
  async execute(input) {
    return buildRemediationPlan(input);
  }
};
