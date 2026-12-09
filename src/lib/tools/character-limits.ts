export type PlatformLimit = {
  id: string;
  name: string;
  limit: number;
  note?: string;
};

/** Public character limits used by the free counter tool (approximate platform rules). */
export const PLATFORM_CHARACTER_LIMITS: PlatformLimit[] = [
  { id: "instagram_caption", name: "Instagram caption", limit: 2200 },
  { id: "instagram_bio", name: "Instagram bio", limit: 150 },
  { id: "facebook_post", name: "Facebook post", limit: 63206 },
  { id: "x_post", name: "X (Twitter) post", limit: 280 },
  { id: "linkedin_post", name: "LinkedIn post", limit: 3000 },
  { id: "tiktok_caption", name: "TikTok caption", limit: 2200 },
  { id: "youtube_title", name: "YouTube title", limit: 100 },
  { id: "youtube_description", name: "YouTube description", limit: 5000 },
  { id: "threads_post", name: "Threads post", limit: 500 },
  { id: "pinterest_description", name: "Pinterest description", limit: 500 },
];

export type LimitCheck = PlatformLimit & {
  length: number;
  remaining: number;
  overBy: number;
  ok: boolean;
  ratio: number;
};

export function countGraphemes(text: string): number {
  if (!text) return 0;
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    let n = 0;
    for (const _ of segmenter.segment(text)) n += 1;
    return n;
  }
  return Array.from(text).length;
}

export function checkPlatformLimits(
  text: string,
  platforms: PlatformLimit[] = PLATFORM_CHARACTER_LIMITS,
): LimitCheck[] {
  const length = countGraphemes(text);
  return platforms.map((p) => {
    const remaining = p.limit - length;
    const overBy = remaining < 0 ? -remaining : 0;
    return {
      ...p,
      length,
      remaining,
      overBy,
      ok: remaining >= 0,
      ratio: p.limit === 0 ? 1 : Math.min(1, length / p.limit),
    };
  });
}
