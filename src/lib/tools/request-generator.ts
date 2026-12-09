export type RequestGeneratorInput = {
  baseUrl: string;
  apiKey: string;
  socialAccountIds: string[];
  text: string;
  mediaUrls: string[];
  scheduledAt?: string;
};

export type GeneratedRequests = {
  curl: string;
  javascript: string;
  body: Record<string, unknown>;
};

function normalizeBaseUrl(baseUrl: string): string {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  return trimmed || "https://api.postlayer.example";
}

export function buildPublishRequests(
  input: RequestGeneratorInput,
): GeneratedRequests {
  const base = normalizeBaseUrl(input.baseUrl);
  const body: Record<string, unknown> = {
    socialAccountIds: input.socialAccountIds.filter(Boolean),
    ...(input.text ? { text: input.text } : {}),
    ...(input.mediaUrls.filter(Boolean).length
      ? { mediaUrls: input.mediaUrls.filter(Boolean) }
      : {}),
    ...(input.scheduledAt?.trim()
      ? { scheduledAt: input.scheduledAt.trim() }
      : {}),
  };

  const json = JSON.stringify(body, null, 2);
  const key = input.apiKey.trim() || "pl_live_YOUR_KEY";

  const curl = [
    `curl -X POST '${base}/v1/posts' \\`,
    `  -H 'Authorization: Bearer ${key}' \\`,
    `  -H 'Content-Type: application/json' \\`,
    `  -d '${JSON.stringify(body)}'`,
  ].join("\n");

  const javascript = `const res = await fetch("${base}/v1/posts", {
  method: "POST",
  headers: {
    Authorization: "Bearer ${key}",
    "Content-Type": "application/json",
  },
  body: JSON.stringify(${json}),
});

const data = await res.json();
console.log(data);`;

  return { curl, javascript, body };
}
