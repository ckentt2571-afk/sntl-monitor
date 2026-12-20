import { describe, expect, it } from "vitest";
import { matchesExpected } from "../src/probes/verify.js";

describe("matchesExpected", () => {
  it("matches expected fields while allowing additional response data", () => {
    expect(
      matchesExpected(
        { exists: true, tier: "gifted", checkedAt: "now" },
        { exists: true, tier: "gifted" }
      )
    ).toBe(true);
  });

  it("rejects a response when an expected field differs", () => {
    expect(
      matchesExpected({ exists: false }, { exists: true })
    ).toBe(false);
  });
});