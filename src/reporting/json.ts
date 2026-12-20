import type { MonitorReport } from "../lib/types.js";

export function reportJson(report: MonitorReport): string {
  return `${JSON.stringify(report, null, 2)}\n`;
}