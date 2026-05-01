import { NexusTool } from "./types.js";
import { fetchSystemIncidentsInputSchema, fetchSystemIncidentsOutputSchema } from "./schemas.js";
import { fetchMockIncidents } from "../services/incidentClient.js";

export const fetchSystemIncidentsTool: NexusTool<
  typeof fetchSystemIncidentsInputSchema,
  typeof fetchSystemIncidentsOutputSchema
> = {
  name: "fetch_system_incidents",
  description:
    "Fetches incident telemetry from a mock external API, including realistic stack traces and failure simulation controls.",
  inputSchema: fetchSystemIncidentsInputSchema,
  outputSchema: fetchSystemIncidentsOutputSchema,
  async execute(input) {
    return fetchMockIncidents(input);
  }
};
