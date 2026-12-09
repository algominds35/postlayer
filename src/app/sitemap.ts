import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/utils";

const routes = [
  "/",
  "/pricing",
  "/features",
  "/platforms",
  "/integrations",
  "/docs",
  "/docs/quickstart",
  "/docs/authentication",
  "/docs/errors",
  "/docs/webhooks",
  "/docs/platform-limits",
  "/docs/account-connection",
  "/docs/scheduling",
  "/docs/examples",
  "/api-reference",
  "/mcp",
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
  const lastModified = new Date("2026-12-09T00:00:00.000Z");
  return routes.map((path) => ({
    url: absoluteUrl(path),
    lastModified,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
