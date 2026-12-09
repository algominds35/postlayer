export type UtmParams = {
  url: string;
  source: string;
  medium: string;
  campaign: string;
  content?: string;
  term?: string;
};

export type UtmBuildResult =
  | { ok: true; href: string }
  | { ok: false; error: string };

export function buildUtmUrl(params: UtmParams): UtmBuildResult {
  const base = params.url.trim();
  if (!base) {
    return { ok: false, error: "Destination URL is required." };
  }

  let parsed: URL;
  try {
    parsed = new URL(base);
  } catch {
    return {
      ok: false,
      error: "Enter a full URL including https:// (or http://).",
    };
  }

  if (!params.source.trim()) {
    return { ok: false, error: "utm_source is required." };
  }
  if (!params.medium.trim()) {
    return { ok: false, error: "utm_medium is required." };
  }
  if (!params.campaign.trim()) {
    return { ok: false, error: "utm_campaign is required." };
  }

  parsed.searchParams.set("utm_source", params.source.trim());
  parsed.searchParams.set("utm_medium", params.medium.trim());
  parsed.searchParams.set("utm_campaign", params.campaign.trim());
  if (params.content?.trim()) {
    parsed.searchParams.set("utm_content", params.content.trim());
  } else {
    parsed.searchParams.delete("utm_content");
  }
  if (params.term?.trim()) {
    parsed.searchParams.set("utm_term", params.term.trim());
  } else {
    parsed.searchParams.delete("utm_term");
  }

  return { ok: true, href: parsed.toString() };
}
