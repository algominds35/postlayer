export type SeoLanding = {
  slug: string;
  path: string;
  title: string;
  h1: string;
  description: string;
  eyebrow: string;
  status: "live" | "coming_soon" | "roadmap";
  statusLabel: string;
  bullets: string[];
  relatedPaths: string[];
};

export const seoLandings: SeoLanding[] = [
  {
    slug: "social-media-api",
    path: "/social-media-api",
    title: "Social Media API",
    h1: "Social Media API for developers",
    description:
      "PostLayer is a versioned social media API for connecting Meta Instagram and Facebook accounts, publishing, scheduling, and inspecting delivery — with more networks on the roadmap.",
    eyebrow: "Product",
    status: "live",
    statusLabel: "Live today: Instagram + Facebook Pages via Meta",
    bullets: [
      "One REST surface for publish, schedule, status, and webhooks",
      "Hashed API keys, workspace isolation, and honest error responses",
      "Built for SaaS products, agencies, and AI agents — not a fake multi-network demo",
    ],
    relatedPaths: [
      "/instagram-posting-api",
      "/facebook-posting-api",
      "/social-media-scheduling-api",
      "/docs",
      "/tools",
    ],
  },
  {
    slug: "instagram-posting-api",
    path: "/instagram-posting-api",
    title: "Instagram Posting API",
    h1: "Instagram Posting API",
    description:
      "Publish Instagram Business and Creator image posts through PostLayer’s Meta-backed Instagram posting API — real Graph calls, never simulated success.",
    eyebrow: "Instagram",
    status: "live",
    statusLabel: "Live — Instagram Business/Creator image publish via Meta",
    bullets: [
      "OAuth connect for Instagram Business/Creator accounts",
      "Publish images with captions through POST /v1/posts",
      "Schedule delivery and inspect per-target status",
    ],
    relatedPaths: [
      "/facebook-posting-api",
      "/social-media-api",
      "/tools/instagram-post-preview",
      "/docs/quickstart",
    ],
  },
  {
    slug: "facebook-posting-api",
    path: "/facebook-posting-api",
    title: "Facebook Posting API",
    h1: "Facebook Posting API",
    description:
      "Publish to Facebook Pages through PostLayer’s Meta-backed Facebook posting API with the same REST contracts as Instagram.",
    eyebrow: "Facebook",
    status: "live",
    statusLabel: "Live — Facebook Page photo/feed publish via Meta",
    bullets: [
      "Connect Facebook Pages with secure OAuth and encrypted tokens",
      "Publish Page posts through one versioned API",
      "Webhooks and request logs for delivery visibility",
    ],
    relatedPaths: [
      "/instagram-posting-api",
      "/social-media-api",
      "/docs/account-connection",
      "/platforms",
    ],
  },
  {
    slug: "tiktok-posting-api",
    path: "/tiktok-posting-api",
    title: "TikTok Posting API",
    h1: "TikTok Posting API",
    description:
      "TikTok posting via PostLayer is coming soon. Today PostLayer publishes to Instagram and Facebook; TikTok will use the same REST contracts when it ships.",
    eyebrow: "TikTok",
    status: "coming_soon",
    statusLabel: "Coming soon — not live yet",
    bullets: [
      "Reserved in the platform registry — never simulated as live",
      "Will share PostLayer’s API keys, scheduling, and webhook model",
      "Use Instagram/Facebook today while TikTok is on the roadmap",
    ],
    relatedPaths: [
      "/instagram-posting-api",
      "/platforms",
      "/social-media-api",
      "/changelog",
    ],
  },
  {
    slug: "linkedin-posting-api",
    path: "/linkedin-posting-api",
    title: "LinkedIn Posting API",
    h1: "LinkedIn Posting API",
    description:
      "LinkedIn posting via PostLayer is coming soon. Live publishing today covers Meta Instagram and Facebook Pages only.",
    eyebrow: "LinkedIn",
    status: "coming_soon",
    statusLabel: "Coming soon — not live yet",
    bullets: [
      "Planned as another adapter behind the same /v1 publish API",
      "No fake LinkedIn success responses in the product today",
      "Start with Instagram/Facebook and reuse the same client later",
    ],
    relatedPaths: [
      "/facebook-posting-api",
      "/platforms",
      "/social-media-api-for-agencies",
      "/docs",
    ],
  },
  {
    slug: "youtube-upload-api",
    path: "/youtube-upload-api",
    title: "YouTube Upload API",
    h1: "YouTube Upload API",
    description:
      "YouTube upload support in PostLayer is coming soon. Current live networks are Instagram and Facebook via Meta.",
    eyebrow: "YouTube",
    status: "coming_soon",
    statusLabel: "Coming soon — not live yet",
    bullets: [
      "Roadmap network — listed honestly as coming soon",
      "Will plug into the same media + posts contracts when ready",
      "Ship Instagram/Facebook workflows with PostLayer today",
    ],
    relatedPaths: [
      "/social-media-api",
      "/platforms",
      "/social-media-scheduling-api",
      "/tools",
    ],
  },
  {
    slug: "social-media-scheduling-api",
    path: "/social-media-scheduling-api",
    title: "Social Media Scheduling API",
    h1: "Social Media Scheduling API",
    description:
      "Schedule Instagram and Facebook posts with PostLayer’s social media scheduling API — durable jobs, cancel, and status via REST.",
    eyebrow: "Scheduling",
    status: "live",
    statusLabel: "Live for Instagram + Facebook Page targets",
    bullets: [
      "Pass scheduledAt on POST /v1/posts for future delivery",
      "Cancel scheduled posts and inspect job status",
      "Worker/cron backed queue — not a browser-only timer",
    ],
    relatedPaths: [
      "/social-media-api",
      "/docs/scheduling",
      "/instagram-posting-api",
      "/tools/social-media-api-request-generator",
    ],
  },
  {
    slug: "social-media-mcp-server",
    path: "/social-media-mcp-server",
    title: "Social Media MCP Server",
    h1: "Social Media MCP Server",
    description:
      "PostLayer’s social media MCP scaffold runs locally over /api/v1 with your workspace API key. Hosted multi-agent MCP remains roadmap — this is architecture prep, not a fake live agents product.",
    eyebrow: "MCP",
    status: "coming_soon",
    statusLabel: "Local MCP scaffold · hosted product still roadmap",
    bullets: [
      "Tools: list_accounts, prepare_post, publish_post (approved), schedule_post, get_post_status",
      "Customer API key auth — Meta OAuth consent stays in the dashboard",
      "Run via npm run mcp; see /mcp and packages/mcp-server",
    ],
    relatedPaths: [
      "/mcp",
      "/docs/mcp",
      "/social-media-api-for-ai-agents",
      "/api-reference",
    ],
  },
  {
    slug: "social-media-api-for-ai-agents",
    path: "/social-media-api-for-ai-agents",
    title: "Social Media API for AI Agents",
    h1: "Social Media API for AI Agents",
    description:
      "Give agents a real social media API: connect Meta accounts, publish or schedule posts, and read status with hashed keys — REST is live; local MCP scaffold wraps the same controls.",
    eyebrow: "AI agents",
    status: "live",
    statusLabel: "Live REST API; local MCP scaffold available",
    bullets: [
      "API-key auth designed for automation and agents",
      "Idempotency, rate limits, and honest Graph errors",
      "Optional local MCP tools — not a hosted multi-agent claim",
    ],
    relatedPaths: [
      "/social-media-mcp-server",
      "/social-media-api",
      "/docs/mcp",
      "/docs/authentication",
      "/tools/social-media-api-request-generator",
    ],
  },
  {
    slug: "social-media-api-for-saas",
    path: "/social-media-api-for-saas",
    title: "Social Media API for SaaS",
    h1: "Social Media API for SaaS products",
    description:
      "Embed social publishing in your SaaS with PostLayer: workspace-scoped keys, Meta Instagram/Facebook publishing, scheduling, and webhooks.",
    eyebrow: "SaaS",
    status: "live",
    statusLabel: "Built for product teams shipping social features",
    bullets: [
      "Workspace isolation and hashed API keys",
      "Versioned REST + OpenAPI for stable client generation",
      "Start with Instagram/Facebook; more networks planned",
    ],
    relatedPaths: [
      "/social-media-api",
      "/pricing",
      "/docs",
      "/social-media-api-for-agencies",
    ],
  },
  {
    slug: "social-media-api-for-agencies",
    path: "/social-media-api-for-agencies",
    title: "Social Media API for Agencies",
    h1: "Social Media API for agencies",
    description:
      "Agencies can connect client Instagram and Facebook Pages, publish and schedule through one API, and expand to more networks as PostLayer ships them.",
    eyebrow: "Agencies",
    status: "live",
    statusLabel: "Live Meta publishing; multi-network roadmap",
    bullets: [
      "Connect multiple accounts under a workspace",
      "Schedule and track delivery without spreadsheet glue",
      "Honest platform coverage — no fake “post everywhere” claims",
    ],
    relatedPaths: [
      "/social-media-scheduling-api",
      "/platforms",
      "/tools/social-media-character-counter",
      "/pricing",
    ],
  },
  {
    slug: "social-media-api-for-n8n",
    path: "/social-media-api-for-n8n",
    title: "Social Media API for n8n",
    h1: "Social Media API for n8n workflows",
    description:
      "Call PostLayer from n8n HTTP Request nodes to publish or schedule Instagram and Facebook posts with a standard REST API and API key.",
    eyebrow: "n8n",
    status: "live",
    statusLabel: "Works with n8n via HTTP Request + API key",
    bullets: [
      "No proprietary n8n node required — use HTTP Request",
      "POST /v1/posts for publish or schedule",
      "Pair with free tools to validate payloads before automating",
    ],
    relatedPaths: [
      "/integrations/n8n",
      "/tools/social-media-publishing-payload-validator",
      "/tools/social-media-api-request-generator",
      "/docs/examples",
      "/social-media-api",
    ],
  },
];

export function getLandingBySlug(slug: string): SeoLanding | undefined {
  return seoLandings.find((l) => l.slug === slug);
}

export function landingByPath(path: string): SeoLanding | undefined {
  return seoLandings.find((l) => l.path === path);
}
