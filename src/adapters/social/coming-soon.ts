import type { SocialProviderAdapter, SocialProviderId } from "./types";

function comingSoonAdapter(
  id: SocialProviderId,
  displayName: string,
): SocialProviderAdapter {
  const unavailable = async () => {
    throw new Error(
      `${displayName} is coming soon. OAuth and publishing are not available.`,
    );
  };

  return {
    id,
    displayName,
    isLive: false,
    getAuthorizationUrl: unavailable,
    exchangeCode: unavailable,
    publish: async () => ({
      success: false,
      errorCode: "coming_soon",
      errorMessage: `${displayName} publishing is not available yet.`,
    }),
  };
}

export const comingSoonAdapters: SocialProviderAdapter[] = [
  comingSoonAdapter("x", "X"),
  comingSoonAdapter("linkedin", "LinkedIn"),
  comingSoonAdapter("tiktok", "TikTok"),
  comingSoonAdapter("youtube", "YouTube"),
  comingSoonAdapter("pinterest", "Pinterest"),
  comingSoonAdapter("threads", "Threads"),
];
