# Probe Catalog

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