import { describe, expect, it } from "vitest";
import {
  isConformingAgentCard,
  summarizeAgentCard
} from "../src/probes/agent-card.js";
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

describe("agent card discovery", () => {
  it("accepts an A2A 1.0 AgentCard", () => {
    const card = {
      name: "SNTL",
      supportedInterfaces: [
        {
          url: "https://sntl-router.vercel.app",
          protocolBinding: "JSONRPC",
          protocolVersion: "1.0"
        }
      ],
      capabilities: { extendedAgentCard: true }
    };

    expect(isConformingAgentCard(card)).toBe(true);
  });

  it("accepts a legacy A2A AgentCard", () => {
    expect(isConformingAgentCard({
      name: "SNTL",
      protocolVersion: "0.3",
      preferredTransport: "JSONRPC",
      url: "https://sntl-router.vercel.app"
    })).toBe(true);
  });

  it("rejects cards without a usable interface", () => {
    expect(isConformingAgentCard({
      name: "SNTL",
      supportedInterfaces: []
    })).toBe(false);
  });

  it("summarizes v1 and legacy discovery fields", () => {
    expect(summarizeAgentCard({
      name: "SNTL",
      supportedInterfaces: [
        {
          url: "https://sntl-router.vercel.app",
          protocolBinding: "JSONRPC",
          protocolVersion: "1.0"
        }
      ],
      skills: [{ id: "attestation.verify" }]
    })).toMatchObject({
      name: "SNTL",
      supportedInterfaces: [
        {
          url: "https://sntl-router.vercel.app",
          protocolBinding: "JSONRPC",
          protocolVersion: "1.0"
        }
      ],
      skills: [{ id: "attestation.verify" }]
    });
  });

});