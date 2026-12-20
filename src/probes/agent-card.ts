import { getJson } from "../adapters/http.js";
import type { ProbeResult, Rail } from "../lib/types.js";

export async function probeAgentCard(rail: Rail): Promise<ProbeResult> {
  const checkedAt = new Date().toISOString();
  const expected = { status: 200, body: "JSON object" };

  try {
    const response = await getJson(
      `${rail.baseUrl}/.well-known/agent-card.json`
    );
    const isJsonObject =
      typeof response.body === "object"
      && response.body !== null
      && !Array.isArray(response.body);
    const status = response.status === 200 && isJsonObject
      ? "passed"
      : "drifted";

    return {
      rail: rail.name,
      probe: "agent-card",
      status,
      httpStatus: response.status,
      latencyMs: response.latencyMs,
      expected,
      actual: {
        status: response.status,
        bodyType: isJsonObject ? "JSON object" : typeof response.body
      },
      checkedAt
    };
  } catch (error) {
    return {
      rail: rail.name,
      probe: "agent-card",
      status: "failed",
      httpStatus: null,
      latencyMs: 0,
      expected,
      actual: null,
      error: error instanceof Error ? error.message : String(error),
      checkedAt
    };
  }
}
