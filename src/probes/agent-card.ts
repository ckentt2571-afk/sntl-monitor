import { getJson } from "../adapters/http.js";
import type { ProbeResult, Rail } from "../lib/types.js";

interface AgentCardSummary {
  name: unknown;
  description: unknown;
  supportedInterfaces: unknown[];
  protocolVersion: unknown;
  preferredTransport: unknown;
  url: unknown;
  extendedAgentCard: unknown;
  skills: unknown[];
  signatures: unknown[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function summarizeAgentCard(body: unknown): AgentCardSummary | null {
  if (!isRecord(body)) return null;

  const capabilities = isRecord(body.capabilities)
    ? body.capabilities
    : {};

  return {
    name: body.name,
    description: body.description,
    supportedInterfaces: Array.isArray(body.supportedInterfaces)
      ? body.supportedInterfaces
      : [],
    protocolVersion: body.protocolVersion,
    preferredTransport: body.preferredTransport,
    url: body.url,
    extendedAgentCard: capabilities.extendedAgentCard,
    skills: Array.isArray(body.skills) ? body.skills : [],
    signatures: Array.isArray(body.signatures) ? body.signatures : []
  };
}

export function isConformingAgentCard(body: unknown): boolean {
  if (!isRecord(body) || typeof body.name !== "string") return false;

  if (Array.isArray(body.supportedInterfaces)) {
    if (body.supportedInterfaces.length === 0) return false;
    return body.supportedInterfaces.every((interfaceValue) =>
      isRecord(interfaceValue)
      && typeof interfaceValue.url === "string"
      && typeof interfaceValue.protocolBinding === "string"
      && typeof interfaceValue.protocolVersion === "string"
    );
  }

  // Accept legacy v0.x cards while SNTL and clients migrate to A2A 1.0.
  return typeof body.url === "string"
    && typeof body.protocolVersion === "string"
    && typeof body.preferredTransport === "string";
}

export async function probeAgentCard(rail: Rail): Promise<ProbeResult> {
  const checkedAt = new Date().toISOString();
  const expected = {
    status: 200,
    body: "A2A AgentCard object",
    discovery: "/.well-known/agent-card.json"
  };

  try {
    const response = await getJson(
      `${rail.baseUrl}/.well-known/agent-card.json`
    );
    const isJsonObject = isRecord(response.body);
    const conforms = isJsonObject && isConformingAgentCard(response.body);
    const status = response.status === 200 && conforms
      ? "passed"
      : "drifted";

    return {
      rail: rail.name,
      probe: "agent-card",
      status,
      httpStatus: response.status,
      latencyMs: response.latencyMs,
      expected,
      actual: isJsonObject
        ? {
            status: response.status,
            bodyType: "JSON object",
            card: summarizeAgentCard(response.body)
          }
        : {
            status: response.status,
            bodyType: Array.isArray(response.body)
              ? "array"
              : typeof response.body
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
