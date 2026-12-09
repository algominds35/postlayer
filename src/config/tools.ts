export type FreeTool = {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  path: string;
};

export const freeTools: FreeTool[] = [
  {
    slug: "social-media-character-counter",
    shortTitle: "Character Counter",
    title: "Social Media Character Counter",
    description:
      "Count characters against Instagram, Facebook, X, LinkedIn, TikTok, YouTube, and more — live in the browser.",
    path: "/tools/social-media-character-counter",
  },
  {
    slug: "social-media-publishing-payload-validator",
    shortTitle: "Payload Validator",
    title: "Social Media Publishing Payload Validator",
    description:
      "Validate PostLayer-style JSON for POST /v1/posts before you hit the API.",
    path: "/tools/social-media-publishing-payload-validator",
  },
  {
    slug: "instagram-post-preview",
    shortTitle: "Instagram Preview",
    title: "Instagram Post Preview",
    description:
      "Preview how a caption and image look in a simple Instagram-style feed card — client-side only.",
    path: "/tools/instagram-post-preview",
  },
  {
    slug: "social-media-api-request-generator",
    shortTitle: "API Request Generator",
    title: "Social Media API Request Generator",
    description:
      "Generate curl and JavaScript snippets for PostLayer’s POST /v1/posts endpoint.",
    path: "/tools/social-media-api-request-generator",
  },
  {
    slug: "utm-link-builder",
    shortTitle: "UTM Link Builder",
    title: "UTM Link Builder",
    description:
      "Build campaign URLs with utm_source, utm_medium, utm_campaign, and optional content/term params.",
    path: "/tools/utm-link-builder",
  },
] as const;

export function getToolBySlug(slug: string): FreeTool | undefined {
  return freeTools.find((t) => t.slug === slug);
}
