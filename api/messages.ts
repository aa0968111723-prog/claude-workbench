export default async function handler(
  req: {
    method?: string;
    url?: string;
    headers: Record<string, string | string[] | undefined>;
    body?: unknown;
  },
  res: { status: (code: number) => { json: (body: unknown) => void } },
) {
  const rawKey = req.headers["x-api-key"];
  const apiKey = Array.isArray(rawKey) ? rawKey[0] : rawKey;

  if (!apiKey) {
    return res.status(401).json({ error: "No API key provided" });
  }

  // After Vercel rewrite, the path is usually /api/messages; default to Anthropic messages API.
  const url = new URL(req.url || "/api/messages", "http://127.0.0.1");
  let path = url.pathname.replace(/^\/api\/messages/, "");
  if (!path || path === "/") {
    path = "/v1/messages";
  }
  const targetUrl = `https://api.anthropic.com${path}`;

  const versionHeader = req.headers["anthropic-version"];
  const version = Array.isArray(versionHeader) ? versionHeader[0] : versionHeader;

  try {
    const fetchRes = await fetch(targetUrl, {
      method: req.method || "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": version || "2023-06-01",
        "content-type": "application/json",
      },
      body:
        req.method !== "GET" && req.method !== "HEAD"
          ? JSON.stringify(req.body ?? {})
          : undefined,
    });
    const data = await fetchRes.json();
    return res.status(fetchRes.status).json(data);
  } catch {
    return res.status(500).json({ error: "Failed to proxy request to Anthropic" });
  }
}
