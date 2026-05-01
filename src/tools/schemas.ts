import { z } from "zod";

export const analyzeCodebaseHealthInputSchema = z.object({
  repoPath: z.string().min(1).default(process.cwd()),
  includeGlobs: z.array(z.string()).default(["**/*.ts", "**/*.tsx", "**/*.js", "**/*.jsx"]),
  excludeGlobs: z.array(z.string()).default(["**/node_modules/**", "**/dist/**", "**/.git/**"]),
  maxFiles: z.number().int().min(1).max(10000).default(1200)
});

export const analyzeCodebaseHealthOutputSchema = z.object({
  summary: z.string(),
  issues: z.array(
    z.object({
      type: z.enum(["large_file", "missing_types", "circular_dependency"]),
      file: z.string(),
      description: z.string()
    })
  )
});

export const fetchSystemIncidentsInputSchema = z.object({
  service: z.string().min(1).default("nexus-core"),
  limit: z.number().int().min(1).max(200).default(20),
  delayMs: z.number().int().min(0).max(10000).default(0),
  failRate: z.number().min(0).max(1).default(0.1)
});

export const fetchSystemIncidentsOutputSchema = z.object({
  incidents: z.array(
    z.object({
      id: z.string(),
      error: z.string(),
      file: z.string(),
      line: z.number().int().positive(),
      stackTrace: z.string()
    })
  )
});

export const remediationIncidentSchema = z.object({
  id: z.string(),
  error: z.string(),
  file: z.string(),
  line: z.number().int().positive(),
  stackTrace: z.string()
});

export const generateRemediationPlanInputSchema = z.object({
  incident: remediationIncidentSchema,
  fileContent: z.string().min(1)
});

export const generateRemediationPlanOutputSchema = z.object({
  rootCause: z.string(),
  fixSteps: z.array(z.string()),
  codeSuggestions: z.array(z.string()),
  riskLevel: z.enum(["low", "medium", "high"])
});

export type AnalyzeCodebaseHealthInput = z.infer<typeof analyzeCodebaseHealthInputSchema>;
export type AnalyzeCodebaseHealthOutput = z.infer<typeof analyzeCodebaseHealthOutputSchema>;
export type FetchSystemIncidentsInput = z.infer<typeof fetchSystemIncidentsInputSchema>;
export type FetchSystemIncidentsOutput = z.infer<typeof fetchSystemIncidentsOutputSchema>;
export type GenerateRemediationPlanInput = z.infer<typeof generateRemediationPlanInputSchema>;
export type GenerateRemediationPlanOutput = z.infer<typeof generateRemediationPlanOutputSchema>;
