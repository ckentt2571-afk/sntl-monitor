export type ProbeStatus = "passed" | "failed" | "drifted";

export interface Rail {
  name: string;
  baseUrl: string;
  kind: "solana" | "base" | "attestation";
}

export interface ProbeResult {
  rail: string;
  probe: string;
  status: ProbeStatus;
  httpStatus: number | null;
  latencyMs: number;
  expected: unknown;
  actual: unknown;
  error?: string;
  checkedAt: string;
}

export interface MonitorSummary {
  passed: number;
  failed: number;
  drifted: number;
}

export interface MonitorReport {
  schemaVersion: "0.0.1";
  runId: string;
  rails: Rail[];
  results: ProbeResult[];
  summary: MonitorSummary;
}