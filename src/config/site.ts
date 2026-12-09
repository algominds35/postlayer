export const siteConfig = {
  name: "PostLayer",
  tagline: "One API. Every social network.",
  description:
    "Connect, publish, schedule and manage social media accounts through a unified API built for developers, SaaS companies and AI agents.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  links: {
    docs: "/docs",
    apiReference: "/api-reference",
    github: "#",
  },
} as const;

export type SiteConfig = typeof siteConfig;
