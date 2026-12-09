import type { SocialProviderId } from "@/adapters/social/types";

export type PlatformAvailability = "live" | "coming_soon";

export type PlatformDefinition = {
  id: SocialProviderId;
  name: string;
  availability: PlatformAvailability;
  description: string;
  connectPath?: string;
};

export const PLATFORMS: PlatformDefinition[] = [
  {
    id: "meta_instagram",
    name: "Instagram",
    availability: "live",
    description: "Business/Creator accounts linked to a Facebook Page. Image publishing via Instagram Graph API.",
    connectPath: "/api/oauth/meta/start?provider=meta_instagram",
  },
  {
    id: "meta_facebook",
    name: "Facebook Pages",
    availability: "live",
    description: "Publish as Pages you manage using Facebook Page access tokens.",
    connectPath: "/api/oauth/meta/start?provider=meta_facebook",
  },
  {
    id: "x",
    name: "X",
    availability: "coming_soon",
    description: "Planned after Meta App Review.",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    availability: "coming_soon",
    description: "Planned.",
  },
  {
    id: "tiktok",
    name: "TikTok",
    availability: "coming_soon",
    description: "Planned.",
  },
  {
    id: "youtube",
    name: "YouTube",
    availability: "coming_soon",
    description: "Planned.",
  },
  {
    id: "pinterest",
    name: "Pinterest",
    availability: "coming_soon",
    description: "Planned.",
  },
  {
    id: "threads",
    name: "Threads",
    availability: "coming_soon",
    description: "Planned.",
  },
];

export function getPlatform(id: SocialProviderId) {
  return PLATFORMS.find((p) => p.id === id) ?? null;
}
