import { AppError } from "../core/errors.js";
import { FetchSystemIncidentsInput, FetchSystemIncidentsOutput } from "../tools/schemas.js";

const errors = [
  "TypeError: Cannot read properties of undefined",
  "RangeError: Maximum call stack size exceeded",
  "Database connection timeout",
  "Unhandled promise rejection",
  "Null reference in request handler"
];

const files = ["src/index.ts", "src/server/registerTools.ts", "src/services/repoAnalyzer.ts", "src/transports/sseTransport.ts"];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export async function fetchMockIncidents(input: FetchSystemIncidentsInput): Promise<FetchSystemIncidentsOutput> {
  if (input.delayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, input.delayMs));
  }

  if (Math.random() < input.failRate) {
    throw new AppError({
      code: "UPSTREAM_UNAVAILABLE",
      message: "Mock incident API failed while simulating upstream outage.",
      retryable: true,
      suggestedAction: "Retry with failRate=0 or lower delayMs."
    });
  }

  const incidents = Array.from({ length: input.limit }, (_, index) => {
    const file = files[index % files.length];
    const error = errors[index % errors.length];
    const line = randomInt(10, 350);
    return {
      id: `${input.service}-${Date.now()}-${index}`,
      error,
      file,
      line,
      stackTrace: `${error}\n    at ${file}:${line}:${randomInt(1, 120)}\n    at processTicksAndRejections (node:internal/process/task_queues:95:5)`
    };
  });

  return { incidents };
}
