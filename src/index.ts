import { rails } from "./config/rails.js";
import type { MonitorReport } from "./lib/types.js";
import { probeAgentCard } from "./probes/agent-card.js";
import { probeVerify } from "./probes/verify.js";
import { reportJson } from "./reporting/json.js";

const knownId =
  "3509ad8b1f0c491d1c19c1db279de54e60b1da6d969886509a59a1eb0a630c61";
const unknownId =
  "09dc71c12d06442d020ad96760ef9dba8aa380171ac76ebd441e5be51a3df4bc";

async function main(): Promise<void> {
  const attestationRail = rails.find((rail) => rail.kind === "attestation");
  if (!attestationRail) {
    throw new Error("No attestation rail is configured");
  }
  const results = await Promise.all([
    ...rails.map(probeAgentCard),
    probeVerify(
      attestationRail,
      knownId,
      "known-id",
      200,
      { exists: true, tier: "gifted" }
    ),
    probeVerify(
      attestationRail,
      unknownId,
      "unknown-id",
      200,
      { exists: false }
    ),
    probeVerify(
      attestationRail,
      "not-a-fingerprint!!",
      "malformed-id",
      400,
      { error: "INVALID_FORMAT" }
    ),
    probeVerify(
      attestationRail,
      "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp",
      "wallet-no-record",
      200,
      { exists: false }
    ),
    probeVerify(
      attestationRail,
      "",
      "empty-path",
      404,
      { error: "NOT_FOUND" }
    )
  ]);

  const summary = results.reduce(
    (current, result) => {
      current[result.status]++;
      return current;
    },
    { passed: 0, failed: 0, drifted: 0 }
  );

  const report: MonitorReport = {
    schemaVersion: "0.0.1",
    runId: new Date().toISOString(),
    rails,
    results,
    summary
  };

  process.stdout.write(reportJson(report));
  if (summary.failed > 0 || summary.drifted > 0) {
    process.exitCode = 1;
  }
}

await main();