import { getJson } from "../adapters/http.js";
import type { ProbeResult, Rail } from "../lib/types.js";

export function matchesExpected(actual: unknown, expected: unknown): boolean {
  if (
    typeof expected !== "object"
    || expected === null
    || Array.isArray(expected)
  ) {
    return JSON.stringify(actual) === JSON.stringify(expected);
  }
  if (typeof actual !== "object" || actual === null || Array.isArray(actual)) {
    return false;
  }

  return Object.entries(expected).every(([key, value]) =>
    matchesExpected((actual as Record<string, unknown>)[key], value)
  );
}

export async function probeVerify(
  rail: Rail,
  id: string,
  name: string,
  expectedStatus: number,
  expectedBody?: unknown
): Promise<ProbeResult> {
  const checkedAt = new Date().toISOString();

  try {
    const response = await getJson(
      `${rail.baseUrl}/attestation/verify/${encodeURIComponent(id)}`
    );
    const status = response.status === expectedStatus
      && (
        expectedBody === undefined
        || matchesExpected(response.body, expectedBody)
      )
      ? "passed"
      : "drifted";

    return {
      rail: rail.name,
      probe: name,
      status,
      httpStatus: response.status,
      latencyMs: response.latencyMs,
      expected: {
        status: expectedStatus,
        body: expectedBody === undefined ? "not asserted" : expectedBody
      },
      actual: { status: response.status, body: response.body },
      checkedAt
    };
  } catch (error) {
    return {
      rail: rail.name,
      probe: name,
      status: "failed",
      httpStatus: null,
      latencyMs: 0,
      expected: {
        status: expectedStatus,
        body: expectedBody === undefined ? "not asserted" : expectedBody
      },
      actual: null,
      error: error instanceof Error ? error.message : String(error),
      checkedAt
    };
  }
}