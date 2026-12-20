export interface HttpResponse {
  status: number;
  body: unknown;
  latencyMs: number;
}

export async function getJson(
  url: string,
  timeoutMs = 10_000
): Promise<HttpResponse> {
  const startedAt = performance.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { accept: "application/json" },
      signal: controller.signal
    });
    const contentType = response.headers.get("content-type") ?? "";
    const body = contentType.includes("application/json")
      ? await response.json()
      : await response.text();

    return {
      status: response.status,
      body,
      latencyMs: Math.round(performance.now() - startedAt)
    };
  } finally {
    clearTimeout(timeout);
  }
}