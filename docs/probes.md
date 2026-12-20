# Probe Catalog

## Agent Card discovery

Requests `GET /.well-known/agent-card.json` from every configured rail and
records the status and latency. The body must be an AgentCard object:

- A2A 1.0 cards require a non-empty `supportedInterfaces` array. Each interface
  must declare `url`, `protocolBinding`, and `protocolVersion`.
- Legacy cards with top-level `url`, `protocolVersion`, and
  `preferredTransport` fields remain accepted during migration.
- The report summarizes discovery fields and does not copy or execute arbitrary
  card content.

## Verify known ID

Calls `GET /attestation/verify/<known-id>` and expects HTTP 200 with
`exists: true` and tier `gifted`.

## Verify unknown ID

Calls `GET /attestation/verify/<unknown-id>` and expects HTTP 200 with
`exists: false`.

## Verify malformed ID

Calls `GET /attestation/verify/not-a-fingerprint!!` and expects HTTP 400 with
an `INVALID_FORMAT` error.

## Verify wallet with no record

Calls `GET /attestation/verify/<wallet-address>` and expects HTTP 200 with
`exists: false`.

Every probe records HTTP status, normalized body, latency, timestamp, and
whether it passed, failed, or drifted.