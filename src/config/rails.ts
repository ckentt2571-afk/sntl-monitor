import type { Rail } from "../lib/types.js";

export const rails: Rail[] = [
  {
    name: "SNTL Solana",
    baseUrl: "https://sntl-router.vercel.app",
    kind: "solana"
  },
  {
    name: "SNTL Base",
    baseUrl: "https://base-router.vercel.app",
    kind: "base"
  },
  {
    name: "SNTL Attestation",
    baseUrl: "https://pop-os.tail08831d.ts.net",
    kind: "attestation"
  }
];