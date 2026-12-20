# SNTL Monitor

SNTL Monitor is an independent conformance and continuity monitor for SNTL
DePIN oracle rails. It verifies live behavior, records test evidence, detects
drift across rails, and exposes blind spots without relying only on SNTL's
own documentation.

**Package:** `sntl-monitor`  
**Version:** `0.0.1`  
**Runtime:** Node.js 20+ with TypeScript

## Purpose

The initial SNTL repository documents five verification cases observed on
2026-12-12. This project makes those cases repeatable and time-series:

- availability and latency for each rail
- pinned known-ID behavior
- pinned unknown-ID behavior
- malformed-ID validation
- wallet-address/no-record behavior
- cross-rail consistency
- agent-card and live endpoint discovery
- append-only JSON evidence for later review

## Existing SNTL endpoints

The monitor checks the standardized `/.well-known/agent-card.json` discovery
document on each public rail host and runs the ID verification cases only on
the attestation rail. Agent cards may use the A2A 1.0
`supportedInterfaces` shape or the legacy v0.x top-level URL/transport fields:

| Rail | URL |
|---|---|
| SNTL Solana router | https://sntl-router.vercel.app |
| SNTL Base router | https://base-router.vercel.app |
| SNTL attestation rail | https://pop-os.tail08831d.ts.net |

## Conformance cases

SNTL's baseline verification behavior is encoded as fixtures:

| Case | Input | Expected response |
|---|---|---|
| Known ID | `3509ad8b1f0c491d1c19c1db279de54e60b1da6d969886509a59a1eb0a630c61` | HTTP 200, `exists: true`, tier `gifted` |
| Unknown ID | `09dc71c12d06442d020ad96760ef9dba8aa380171ac76ebd441e5be51a3df4bc` | HTTP 200, `exists: false` |
| Malformed input | `not-a-fingerprint!!` | HTTP 400, `INVALID_FORMAT` |
| Wallet, no record | `5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp` | HTTP 200, `exists: false` |
| Empty path | `/attestation/verify/` | HTTP 404, `NOT_FOUND` |

The monitor reports endpoint behavior but does not treat the documented
baseline as proof that future behavior is correct. A drift result means that
the live response differs from the pinned expectation and requires review.

## Project layout

```text
sntl-monitor/
├── .github/workflows/    Scheduled and pull-request probes
├── dashboard/            Static dashboard source
├── docs/                 Architecture and probe definitions
├── fixtures/             Pinned conformance inputs and expectations
├── results/              Append-only JSON and generated summaries
├── src/
│   ├── adapters/         HTTP and future protocol adapters
│   ├── config/           Rail, endpoint, and timeout configuration
│   ├── lib/              Shared types and utilities
│   ├── probes/           Individual live conformance probes
│   └── reporting/        JSON and dashboard reporters
└── tests/                Unit and integration tests
```

## Quick start

Requires Node.js 20 or newer.

```bash
npm install
npm run build
npm test
npm run dev
```

The current CLI prints a JSON run report. Exit status is non-zero when a probe
fails or the live result drifts from an expected fixture.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Run probes through TypeScript |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled monitor |
| `npm test` | Run the test suite once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run check` | Build and test |

## Data model

Each run produces a stable, machine-readable object:

```json
{
  "schemaVersion": "0.0.1",
  "runId": "2026-12-20T07:32:32.136Z",
  "rails": [],
  "summary": {
    "passed": 0,
    "failed": 0,
    "drifted": 0
  }
}
```

## Automation

The GitHub Actions workflow can be run manually or runs every six hours. Each
run builds and tests the project, probes the configured rails, and uploads its
JSON report as a 90-day workflow artifact. A failed or drifted probe fails the
workflow while still attempting to upload its report.

Automatic issue creation, signed/checksummed history, and a published dashboard
are future improvements; the current workflow does not claim to provide them.

Automation must never include secrets in fixtures or report bodies.

## Status and scope

Version `0.0.1` is a scaffold. The HTTP adapter and verify probes are intended
as the first implementation slice. It will remain independent of SNTL's
repositories and will not claim to attest to data truth beyond what it can
actually observe.

## Contributing

Keep probes deterministic, pin external facts in fixtures, and add a regression
test for every behavior change. Network calls should use explicit timeouts and
never mutate state on the rails.
