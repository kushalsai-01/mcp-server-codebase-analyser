import { GenerateRemediationPlanInput, GenerateRemediationPlanOutput } from "../tools/schemas.js";

export function buildRemediationPlan(input: GenerateRemediationPlanInput): GenerateRemediationPlanOutput {
  const stack = input.incident.stackTrace.toLowerCase();
  const content = input.fileContent.toLowerCase();

  let rootCause = "Insufficient defensive checks in runtime path.";
  let riskLevel: GenerateRemediationPlanOutput["riskLevel"] = "medium";

  if (stack.includes("maximum call stack")) {
    rootCause = "Recursive or cyclic call path without termination.";
    riskLevel = "high";
  } else if (stack.includes("cannot read properties")) {
    rootCause = "Missing null/undefined guard before property access.";
    riskLevel = "high";
  } else if (content.includes("any")) {
    rootCause = "Weak typing increased chance of runtime errors.";
  }

  const fixSteps = [
    `Reproduce incident '${input.incident.id}' with focused unit test.`,
    `Patch ${input.incident.file}:${input.incident.line} with null/shape guards and explicit branching.`,
    "Add regression coverage and enforce lint/type checks in CI."
  ];

  const codeSuggestions = [
    "Add zod runtime input validation at boundary functions.",
    "Replace implicit any with strict interfaces and return types.",
    "Wrap external dependency calls in retry + timeout guard."
  ];

  return { rootCause, fixSteps, codeSuggestions, riskLevel };
}
