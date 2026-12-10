import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/utils";
import { freeTools } from "@/config/tools";
import { seoLandings } from "@/config/seo-landings";

const staticRoutes = [
  "/",
  "/pricing",
  "/features",
  "/platforms",
  "/integrations",
  "/guides",
  "/docs",
  "/docs/quickstart",
  "/docs/authentication",
  "/docs/errors",
  "/docs/webhooks",
  "/docs/platform-limits",
  "/docs/account-connection",
  "/docs/scheduling",
  "/docs/examples",
  "/docs/mcp",
  "/api-reference",
  "/mcp",
  "/integrations/n8n",
  "/integrations/make",
  "/integrations/zapier",
  "/tools",
  "/blog",
  "/changelog",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/data-deletion",
  "/data-deletion/status",
  "/login",
  "/register",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-10T00:00:00.000Z");
  const landingPaths = seoLandings.map((l) => l.path);
  const routes = Array.from(
    new Set([
      ...staticRoutes,
      ...freeTools.map((t) => t.path),
      ...landingPaths,
    ]),
  );

  return routes.map((path) => ({
    url: absoluteUrl(path),
    lastModified,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority:
      path === "/"
        ? 1
        : path.startsWith("/tools") || path.includes("api")
          ? 0.8
          : 0.7,
  }));
}
