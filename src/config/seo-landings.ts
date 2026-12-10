export type SeoFaq = { question: string; answer: string };

export type SeoSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type SeoComparison = {
  caption: string;
  headers: string[];
  rows: string[][];
};

export type SeoCodeSample = {
  title: string;
  language: string;
  code: string;
};

export type SeoLanding = {
  slug: string;
  path: string;
  title: string;
  h1: string;
  description: string;
  eyebrow: string;
  status: "live" | "coming_soon" | "roadmap" | "beta";
  statusLabel: string;
  bullets: string[];
  relatedPaths: string[];
  /** Featured on /guides hub */
  featured?: boolean;
  sections?: SeoSection[];
  comparison?: SeoComparison;
  codeSample?: SeoCodeSample;
  faqs?: SeoFaq[];
  caveats?: string[];
};

export const seoLandings: SeoLanding[] = [
  {
    slug: "social-media-api",
    path: "/social-media-api",
    title: "Social Media API",
    h1: "Unified social media API for developers",
    description:
      "PostLayer is a versioned social media API for connecting Meta Instagram and Facebook accounts, publishing, scheduling, and inspecting delivery — with more networks on the roadmap.",
    eyebrow: "Product",
    status: "live",
    statusLabel:
      "Live today: Instagram + Facebook Pages via Meta (App Review required for public customers)",
    featured: true,
    bullets: [
      "One REST surface for publish, schedule, status, and webhooks",
      "Hashed API keys, workspace isolation, and honest error responses",
      "Built for SaaS products, agencies, and AI agents — not a fake multi-network demo",
    ],
    relatedPaths: [
      "/instagram-posting-api",
      "/facebook-posting-api",
      "/social-media-scheduling-api",
      "/social-media-webhooks",
      "/guides",
      "/docs",
      "/tools",
      "/waitlist",
    ],
    sections: [
      {
        heading: "What “unified” means here",
        paragraphs: [
          "PostLayer exposes one /api/v1 contract for accounts, media, posts, scheduling, analytics stubs, and webhooks. Adapters talk to each network’s native API behind that surface.",
          "Today those adapters are Meta Instagram Graph and Facebook Pages. Other networks are listed as coming soon — never simulated as successful publishes.",
        ],
        bullets: [
          "POST /v1/posts for immediate or scheduled delivery",
          "Workspace-scoped hashed API keys",
          "Idempotency keys and duplicate fingerprint protection",
        ],
      },
      {
        heading: "When you should use PostLayer",
        paragraphs: [
          "Use it when you want a durable publishing layer for product features, automation, or agents — not a consumer scheduling UI with fake “post everywhere” marketing.",
          "If you only need Instagram/Facebook for a single brand and are fine maintaining Graph tokens yourself, Meta’s own APIs remain a valid choice. PostLayer adds keys, queues, webhooks, and multi-tenant isolation.",
        ],
      },
    ],
    comparison: {
      caption: "PostLayer scope vs typical claims",
      headers: ["Capability", "PostLayer today", "Honest note"],
      rows: [
        [
          "Instagram image publish",
          "Live via Meta Graph",
          "Business/Creator + Page; App Review for public use",
        ],
        [
          "Facebook Page publish",
          "Live via Meta Graph",
          "Same OAuth app; tokens encrypted at rest",
        ],
        [
          "TikTok / LinkedIn / YouTube",
          "Coming soon",
          "Listed in registry — not live",
        ],
        [
          "Hosted multi-agent MCP",
          "Roadmap",
          "Local MCP scaffold exists; not a hosted product",
        ],
      ],
    },
    codeSample: {
      title: "Publish an image post",
      language: "bash",
      code: `curl -X POST "$POSTLAYER_URL/api/v1/posts" \\
  -H "Authorization: Bearer $POSTLAYER_API_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: demo-001" \\
  -d '{
    "accountIds": ["acc_..."],
    "caption": "Shipped from the unified API",
    "mediaUrls": ["https://cdn.example.com/hero.jpg"]
  }'`,
    },
    faqs: [
      {
        question: "Which networks are actually live?",
        answer:
          "Instagram Business/Creator image posts and Facebook Page posts via Meta. TikTok, LinkedIn, YouTube, X, and others are coming soon — they return honest not-implemented behavior, never fake success.",
      },
      {
        question: "Is Meta App Review complete?",
        answer:
          "Not claimed. Until Meta App Review and Advanced Access are approved for your production app, Graph publishing is limited to roles/testers. Join the beta waitlist for early access updates.",
      },
      {
        question: "How is this different from calling Graph directly?",
        answer:
          "You still need Meta OAuth consent in the dashboard. PostLayer adds versioned REST, hashed keys, scheduling jobs, webhooks, rate limits, and workspace isolation around those Graph calls.",
      },
    ],
    caveats: [
      "Never claims unapproved Meta / customer-ready Graph access is available to the public.",
      "Live networks = Instagram + Facebook Pages only.",
    ],
  },
  {
    slug: "instagram-posting-api",
    path: "/instagram-posting-api",
    title: "Instagram Graph API Publishing",
    h1: "Instagram posting API (Graph publish)",
    description:
      "Publish Instagram Business and Creator image posts through PostLayer’s Meta-backed Instagram Graph publishing API — real Graph calls, development-mode caveats documented, never simulated success.",
    eyebrow: "Instagram",
    status: "live",
    statusLabel:
      "Live — Instagram Business/Creator image publish via Meta Graph (dev mode / App Review caveats apply)",
    featured: true,
    bullets: [
      "OAuth connect for Instagram Business/Creator accounts linked to a Facebook Page",
      "Publish images with captions through POST /v1/posts",
      "Schedule delivery and inspect per-target status",
    ],
    relatedPaths: [
      "/facebook-posting-api",
      "/social-media-api",
      "/social-media-scheduling-api",
      "/tools/instagram-post-preview",
      "/docs/quickstart",
      "/waitlist",
    ],
    sections: [
      {
        heading: "How Instagram Graph publishing works here",
        paragraphs: [
          "PostLayer’s Instagram adapter uses Meta’s Instagram Graph API container → publish flow for image posts. Captions and media HTTPS URLs are sent to Graph; PostLayer records per-target status from the adapter response.",
          "Accounts must be Instagram Business or Creator accounts linked to a Facebook Page you manage. Personal IG accounts are not supported.",
        ],
      },
      {
        heading: "Development mode caveats (read before integrating)",
        paragraphs: [
          "Meta apps start in Development Mode. Until App Review grants the relevant permissions with Advanced Access, only app roles (admins, developers, testers) can complete OAuth and publish.",
          "PostLayer never pretends public customer publishing works before that approval. Failed Graph responses surface as honest API errors — not success: true.",
        ],
        bullets: [
          "Configure OAuth redirect, deauthorize, and data-deletion callbacks on the same HTTPS origin",
          "Encrypt tokens at rest (TOKEN_ENCRYPTION_KEY)",
          "Use Business/Creator + Page linkage; verify in Meta Business settings",
        ],
      },
    ],
    codeSample: {
      title: "Schedule an Instagram image",
      language: "bash",
      code: `curl -X POST "$POSTLAYER_URL/api/v1/posts" \\
  -H "Authorization: Bearer $POSTLAYER_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "accountIds": ["acc_ig_..."],
    "caption": "Queued for IG",
    "mediaUrls": ["https://cdn.example.com/shot.jpg"],
    "scheduledAt": "2026-12-15T15:00:00.000Z"
  }'`,
    },
    faqs: [
      {
        question: "Does this wrap Instagram Graph API?",
        answer:
          "Yes. Publishing goes through Meta Graph via PostLayer’s Instagram adapter. You still authorize with Meta Login; PostLayer stores encrypted tokens and exposes a stable REST contract.",
      },
      {
        question: "Can I publish Reels or Stories today?",
        answer:
          "Image feed posts are the live path today. Other Instagram formats are not claimed as live — check the changelog as adapters expand.",
      },
      {
        question: "What happens in Development Mode?",
        answer:
          "Only users with roles on your Meta app can connect and publish. Public customers require App Review. Join /waitlist for beta access updates — we do not claim unapproved functionality is customer-ready.",
      },
    ],
    caveats: [
      "Development Mode / App Review limits apply until Meta approves Advanced Access.",
      "Image posts only in the current adapter path.",
    ],
  },
  {
    slug: "facebook-posting-api",
    path: "/facebook-posting-api",
    title: "Facebook Pages API Publishing",
    h1: "Facebook Pages publishing API",
    description:
      "Publish to Facebook Pages through PostLayer’s Meta-backed Facebook Pages API with the same REST contracts as Instagram — real Graph calls and honest errors.",
    eyebrow: "Facebook",
    status: "live",
    statusLabel:
      "Live — Facebook Page photo/feed publish via Meta (App Review for public customers)",
    featured: true,
    bullets: [
      "Connect Facebook Pages with secure OAuth and encrypted tokens",
      "Publish Page posts through one versioned API",
      "Webhooks and request logs for delivery visibility",
    ],
    relatedPaths: [
      "/instagram-posting-api",
      "/social-media-api",
      "/social-media-webhooks",
      "/docs/account-connection",
      "/platforms",
      "/waitlist",
    ],
    sections: [
      {
        heading: "Page publishing, not personal profiles",
        paragraphs: [
          "The Facebook adapter publishes as Pages you manage using Page access tokens obtained through Meta OAuth. Personal profile posting is out of scope.",
          "The same workspace API key and /v1/posts body shape work for Instagram and Facebook targets — only accountIds differ.",
        ],
      },
      {
        heading: "Permissions and review honesty",
        paragraphs: [
          "Production use for customers outside your Meta app roles requires App Review for the Page publishing permissions your app requests.",
          "Until then, treat Facebook publishing as developer/tester capable — not as a finished customer-ready Meta product claim.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I post to personal Facebook profiles?",
        answer:
          "No. PostLayer targets Facebook Pages you administer. That matches Meta’s supported Page publishing model.",
      },
      {
        question: "Are Insights fully live?",
        answer:
          "Analytics endpoints exist with honest coverage for what adapters return. Do not assume full Insights parity until documented as such.",
      },
    ],
    caveats: [
      "Pages only; App Review required for public customer OAuth beyond app roles.",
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
      "/waitlist",
      "/changelog",
    ],
    faqs: [
      {
        question: "Can I publish to TikTok through PostLayer today?",
        answer:
          "No. TikTok is explicitly coming soon. Attempts are not faked as successful publishes.",
      },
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
      "/waitlist",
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
      "/waitlist",
    ],
  },
  {
    slug: "social-media-scheduling-api",
    path: "/social-media-scheduling-api",
    title: "Schedule Posts via API",
    h1: "Schedule social posts via API",
    description:
      "Schedule Instagram and Facebook posts with PostLayer’s social media scheduling API — durable Postgres jobs, cancel, and status via REST.",
    eyebrow: "Scheduling",
    status: "live",
    statusLabel: "Live for Instagram + Facebook Page targets",
    featured: true,
    bullets: [
      "Pass scheduledAt on POST /v1/posts for future delivery",
      "Cancel scheduled posts and inspect job status",
      "Worker/cron backed queue — not a browser-only timer",
    ],
    relatedPaths: [
      "/social-media-api",
      "/social-media-webhooks",
      "/docs/scheduling",
      "/instagram-posting-api",
      "/tools/social-media-api-request-generator",
      "/waitlist",
    ],
    sections: [
      {
        heading: "Durable jobs, not setTimeout",
        paragraphs: [
          "Scheduled posts land in Postgres job_queue and are claimed by POST /api/internal/jobs/process (SCHEDULER_SECRET) or npm run worker:scheduler.",
          "You can cancel before fire time and poll status — suitable for SaaS backends and automation runners.",
        ],
      },
    ],
    codeSample: {
      title: "Schedule then cancel",
      language: "bash",
      code: `# schedule
curl -X POST "$POSTLAYER_URL/api/v1/posts" \\
  -H "Authorization: Bearer $POSTLAYER_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"accountIds":["acc_..."],"caption":"Later","mediaUrls":["https://cdn.example.com/a.jpg"],"scheduledAt":"2026-12-20T12:00:00.000Z"}'

# cancel
curl -X POST "$POSTLAYER_URL/api/v1/posts/$POST_ID/cancel" \\
  -H "Authorization: Bearer $POSTLAYER_API_KEY"`,
    },
    faqs: [
      {
        question: "What timezone does scheduledAt use?",
        answer:
          "Use ISO-8601 timestamps with an explicit offset or Z (UTC). The worker interprets absolute instants.",
      },
      {
        question: "Does scheduling work without Meta App Review?",
        answer:
          "You can enqueue jobs in Development Mode for tester accounts. Public customer publishing still needs Meta approval — scheduling does not bypass Graph access limits.",
      },
    ],
  },
  {
    slug: "social-media-webhooks",
    path: "/social-media-webhooks",
    title: "Webhooks for Social Publishing",
    h1: "Webhooks for social publishing",
    description:
      "Receive signed PostLayer webhooks when posts schedule, publish, fail, or cancel — built for automation, agents, and SaaS backends.",
    eyebrow: "Webhooks",
    status: "live",
    statusLabel: "Live signed webhooks for post lifecycle events",
    featured: true,
    bullets: [
      "Events: post.scheduled, post.published, post.failed, post.canceled, account.disconnected",
      "HMAC-SHA256 signatures with timestamp skew window",
      "HTTPS URLs with SSRF guards; secrets shown once then encrypted",
    ],
    relatedPaths: [
      "/docs/webhooks",
      "/social-media-scheduling-api",
      "/social-media-api",
      "/social-media-api-for-n8n",
      "/api-reference",
      "/waitlist",
    ],
    sections: [
      {
        heading: "Why webhooks instead of polling",
        paragraphs: [
          "Publishing is asynchronous once Graph accepts a job. Webhooks push lifecycle changes to your HTTPS endpoint so n8n, agents, and backends can react without busy-polling.",
          "Register endpoints with POST /api/v1/webhooks. The signing secret (whsec_…) is returned once — store it like an API key.",
        ],
      },
      {
        heading: "Verify every delivery",
        paragraphs: [
          "Headers include X-PostLayer-Event, X-PostLayer-Timestamp, and X-PostLayer-Signature: v1=<hex>. Signature = HMAC-SHA256(secret, `{timestamp}.{rawBody}`) with a skew window.",
          "Webhook URLs must be HTTPS (localhost HTTP allowed for local tests). Private and link-local hosts are rejected.",
        ],
      },
    ],
    codeSample: {
      title: "Register a webhook",
      language: "bash",
      code: `curl -X POST "$POSTLAYER_URL/api/v1/webhooks" \\
  -H "Authorization: Bearer $POSTLAYER_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://example.com/hooks/postlayer",
    "events": ["post.published", "post.failed"]
  }'`,
    },
    faqs: [
      {
        question: "Are Meta webhooks the same as PostLayer webhooks?",
        answer:
          "No. Meta has its own callback URLs for deauthorize and data deletion. PostLayer webhooks notify your app about PostLayer post lifecycle events after our adapters run.",
      },
      {
        question: "Where do I see delivery attempts?",
        answer:
          "In the dashboard Webhooks panel and via GET /api/v1/webhooks/{id}. Failures are recorded — we do not hide delivery errors.",
      },
    ],
  },
  {
    slug: "social-media-mcp-server",
    path: "/social-media-mcp-server",
    title: "Social Media MCP Server",
    h1: "Social media MCP integrations",
    description:
      "PostLayer’s social media MCP scaffold runs locally over /api/v1 with your workspace API key. Hosted multi-agent MCP remains roadmap — this is architecture prep, not a fake live agents product.",
    eyebrow: "MCP",
    status: "roadmap",
    statusLabel: "Local MCP scaffold · hosted product still roadmap",
    featured: true,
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
      "/waitlist",
    ],
    sections: [
      {
        heading: "Scaffold ≠ hosted multi-agent product",
        paragraphs: [
          "packages/mcp-server exposes Model Context Protocol tools that call PostLayer’s REST API with POSTLAYER_API_KEY. It does not embed Meta app secrets and cannot skip Meta Login consent.",
          "A hosted, multi-tenant MCP offering is still roadmap. Marketing that claims otherwise would be dishonest — we label this clearly.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is there a hosted PostLayer MCP endpoint?",
        answer:
          "Not as a finished product. Run the local scaffold against your deployment. Hosted MCP remains on the roadmap.",
      },
      {
        question: "Can an agent publish without human Meta consent?",
        answer:
          "No. Connect Instagram/Facebook in the dashboard OAuth flow first. Agents use your workspace API key only after accounts are connected.",
      },
    ],
    caveats: [
      "Local scaffold available; hosted MCP not claimed live.",
    ],
  },
  {
    slug: "social-media-api-for-ai-agents",
    path: "/social-media-api-for-ai-agents",
    title: "AI Agents Social Posting",
    h1: "Social posting API for AI agents",
    description:
      "Give agents a real social media API: connect Meta accounts, publish or schedule posts, and read status with hashed keys — REST is live; local MCP scaffold wraps the same controls.",
    eyebrow: "AI agents",
    status: "live",
    statusLabel: "Live REST API; local MCP scaffold available",
    featured: true,
    bullets: [
      "API-key auth designed for automation and agents",
      "Idempotency, rate limits, and honest Graph errors",
      "Optional local MCP tools — not a hosted multi-agent claim",
    ],
    relatedPaths: [
      "/social-media-mcp-server",
      "/social-media-api",
      "/social-media-webhooks",
      "/docs/mcp",
      "/docs/authentication",
      "/tools/social-media-api-request-generator",
      "/waitlist",
    ],
    sections: [
      {
        heading: "Agent-safe publishing patterns",
        paragraphs: [
          "Prefer prepare/review flows: have the agent draft caption + media, then require an explicit approval step before publish_post (MCP) or POST /v1/posts.",
          "Use Idempotency-Key on every mutating call so retries from agent loops do not double-post.",
        ],
      },
    ],
    faqs: [
      {
        question: "Should agents call Meta Graph directly?",
        answer:
          "They can, but you then own token storage, scheduling, and multi-tenant keys. PostLayer centralizes those concerns behind /v1 while keeping Meta consent in your product UI.",
      },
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
    featured: true,
    bullets: [
      "Workspace isolation and hashed API keys",
      "Versioned REST + OpenAPI for stable client generation",
      "Start with Instagram/Facebook; more networks planned",
    ],
    relatedPaths: [
      "/social-media-api",
      "/alternatives/social-media-publishing-apis",
      "/pricing",
      "/docs",
      "/social-media-api-for-agencies",
      "/waitlist",
    ],
    sections: [
      {
        heading: "Product embedding checklist",
        paragraphs: [
          "Create a workspace per tenant or map your tenants onto workspaces carefully. Issue hashed API keys server-side. Connect Meta accounts via OAuth in your users’ sessions — never ask for passwords.",
          "Surface PostLayer’s honest availability badges in your own UI so customers know Instagram/Facebook are live and others are coming soon.",
        ],
      },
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
      "/waitlist",
    ],
  },
  {
    slug: "social-media-api-for-n8n",
    path: "/social-media-api-for-n8n",
    title: "n8n Social Media Automation",
    h1: "n8n social media automation with PostLayer",
    description:
      "Call PostLayer from n8n HTTP Request nodes to publish or schedule Instagram and Facebook posts with a standard REST API and API key — no proprietary node required.",
    eyebrow: "n8n",
    status: "live",
    statusLabel: "Works with n8n via HTTP Request + API key",
    featured: true,
    bullets: [
      "No proprietary n8n node required — use HTTP Request",
      "POST /v1/posts for publish or schedule",
      "Pair with free tools to validate payloads before automating",
    ],
    relatedPaths: [
      "/integrations/n8n",
      "/social-media-webhooks",
      "/tools/social-media-publishing-payload-validator",
      "/tools/social-media-api-request-generator",
      "/docs/examples",
      "/social-media-api",
      "/waitlist",
    ],
    sections: [
      {
        heading: "Typical n8n flow",
        paragraphs: [
          "1) Validate payload with the free publishing validator tool. 2) HTTP Request → POST /api/v1/posts with Authorization: Bearer. 3) Optional: webhook trigger node on post.published / post.failed.",
          "Make and Zapier follow the same BYO HTTP pattern — see /integrations.",
        ],
        bullets: [
          "Store the API key in n8n credentials, not in plaintext nodes shared publicly",
          "Use Idempotency-Key when workflows can retry",
          "Remember Meta Development Mode limits until App Review",
        ],
      },
    ],
    faqs: [
      {
        question: "Is there an official n8n community node?",
        answer:
          "Not required. HTTP Request against /api/v1 is the supported path today. A native node may come later; we do not claim one ships with PostLayer.",
      },
    ],
  },
  {
    slug: "alternatives-social-media-publishing-apis",
    path: "/alternatives/social-media-publishing-apis",
    title: "Buffer, Hootsuite & Ayrshare Alternatives",
    h1: "Alternatives to Buffer, Hootsuite API & Ayrshare",
    description:
      "A fair, factual comparison of developer-oriented social publishing options — including when PostLayer fits and when a scheduler UI or another API is the better choice.",
    eyebrow: "Alternatives",
    status: "live",
    statusLabel:
      "PostLayer live networks: Instagram + Facebook Pages · others coming soon",
    featured: true,
    bullets: [
      "Developer-first REST + webhooks vs consumer scheduling UIs",
      "Honest coverage: Meta live; no fake multi-network parity claims",
      "Use this page to pick the right tool — including “not PostLayer”",
    ],
    relatedPaths: [
      "/social-media-api",
      "/pricing",
      "/platforms",
      "/social-media-api-for-saas",
      "/guides",
      "/waitlist",
    ],
    sections: [
      {
        heading: "How to read this comparison",
        paragraphs: [
          "Buffer and Hootsuite are primarily social management products with scheduling UIs, team workflows, and (variously) APIs or partner programs. Ayrshare and similar vendors sell multi-network publishing APIs aimed at developers.",
          "PostLayer competes on the developer-API axis: versioned REST, hashed keys, scheduling jobs, and webhooks — starting with Meta Instagram and Facebook Pages. We do not claim feature parity with every competitor network or UI.",
        ],
      },
      {
        heading: "When PostLayer is a fit",
        paragraphs: [
          "You are embedding publishing into a SaaS, agent, or automation stack and want one /v1 contract with honest platform badges.",
          "You are fine starting on Instagram + Facebook while other adapters are coming soon — and you need scheduling + signed webhooks.",
        ],
      },
      {
        heading: "When to pick something else",
        paragraphs: [
          "Choose Buffer/Hootsuite-class tools when your team needs a polished human scheduling UI, approvals calendar, and inbox more than a raw API.",
          "Choose another publishing API if you require many live networks on day one. PostLayer will not pretend those adapters exist before they ship.",
        ],
      },
    ],
    comparison: {
      caption: "Factual positioning (not a smear sheet)",
      headers: ["Need", "Scheduler UI (e.g. Buffer/Hootsuite)", "Multi-network API vendors", "PostLayer"],
      rows: [
        [
          "Human calendar / approvals UI",
          "Strong focus",
          "Usually secondary",
          "Dashboard helpers; API-first",
        ],
        [
          "Versioned publish API",
          "Varies / limited",
          "Core product",
          "Core product (/v1)",
        ],
        [
          "Instagram + Facebook publish",
          "Typically yes",
          "Typically yes",
          "Live via Meta Graph",
        ],
        [
          "TikTok / LinkedIn / YouTube",
          "Often available",
          "Often available",
          "Coming soon — not live",
        ],
        [
          "Honesty about review / beta",
          "Vendor-dependent",
          "Vendor-dependent",
          "Explicit badges + waitlist",
        ],
      ],
    },
    faqs: [
      {
        question: "Is PostLayer a Buffer alternative?",
        answer:
          "Only if you need an API infrastructure layer. If you need Buffer’s scheduling UI for marketers, stay on a scheduler product. PostLayer is not positioning as a full social suite clone.",
      },
      {
        question: "Is this an Ayrshare alternative?",
        answer:
          "On the developer publishing-API axis, yes — with narrower live network coverage today (Meta only) and explicit roadmap labels for the rest.",
      },
      {
        question: "Do you claim more networks than you support?",
        answer:
          "No. Live = Instagram + Facebook Pages. Everything else is coming soon or roadmap, including hosted MCP.",
      },
    ],
    caveats: [
      "Competitor names used for factual positioning only — verify their current features on their sites.",
      "PostLayer does not claim Meta App Review completion for public customers.",
    ],
  },
  {
    slug: "waitlist",
    path: "/waitlist",
    title: "Beta Waitlist",
    h1: "Join the PostLayer beta waitlist",
    description:
      "Get early access updates while PostLayer completes Meta App Review and production hardening. Instagram/Facebook Graph publishing is not claimed as public customer-ready yet.",
    eyebrow: "Early access",
    status: "beta",
    statusLabel:
      "Beta waitlist — not a claim that unapproved Meta publishing is publicly available",
    featured: true,
    bullets: [
      "Email capture for beta / early access announcements",
      "Clear honesty: Development Mode and App Review limit public Graph use",
      "Same product direction: unified /v1 for developers, agents, and automation",
    ],
    relatedPaths: [
      "/guides",
      "/social-media-api",
      "/platforms",
      "/pricing",
      "/docs",
      "/contact",
    ],
    sections: [
      {
        heading: "What you are joining",
        paragraphs: [
          "The waitlist captures interest before commercial Meta API approval and broader platform adapters. We email when beta seats or review milestones open — not fake “you’re fully live on every network” promises.",
          "You can still explore docs, free tools, and the API shapes today. Publishing for unrestricted public customers remains gated by Meta App Review.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does joining grant API keys that bypass Meta review?",
        answer:
          "No. Waitlist signup does not unlock unapproved Graph permissions. Keys and OAuth still obey Meta’s Development Mode and review rules.",
      },
      {
        question: "How is my email stored?",
        answer:
          "When Supabase is configured, emails land in the beta_waitlist table (migration 006). If Supabase env is missing, the API responds gracefully and documents the requirement in DEPLOYMENT.md — we do not silently pretend persistence succeeded without saying so.",
      },
    ],
    caveats: [
      "Waitlist ≠ customer-ready Meta publishing.",
      "Integrations still in development are marked coming soon / roadmap elsewhere on the site.",
    ],
  },
];

export function getLandingBySlug(slug: string): SeoLanding | undefined {
  return seoLandings.find((l) => l.slug === slug);
}

export function landingByPath(path: string): SeoLanding | undefined {
  return seoLandings.find((l) => l.path === path);
}

export function featuredLandings(): SeoLanding[] {
  return seoLandings.filter((l) => l.featured);
}
