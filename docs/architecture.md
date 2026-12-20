# Architecture

SNTL Monitor separates transport, probe, reporting, and automation concerns.

- `adapters/` owns HTTP behavior and network errors.
- `config/` owns rail endpoints and timeouts.
- `probes/` owns each public conformance assertion.
- `reporting/` owns result serialization.
- `results/` stores machine-readable run evidence.
- `dashboard/` publishes a static human-readable summary.

The first implementation is read-only. It must not mint, update, or purchase
anything as a side effect.