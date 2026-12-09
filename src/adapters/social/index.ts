import { comingSoonAdapters } from "./coming-soon";
import { facebookAdapter } from "./meta/facebook";
import { instagramAdapter } from "./meta/instagram";
import type { SocialProviderAdapter, SocialProviderId } from "./types";

const adapters = new Map<SocialProviderId, SocialProviderAdapter>();

export function registerSocialAdapter(adapter: SocialProviderAdapter) {
  adapters.set(adapter.id, adapter);
}

export function getSocialAdapter(id: SocialProviderId) {
  return adapters.get(id) ?? null;
}

export function listSocialAdapters() {
  return Array.from(adapters.values());
}

export function listLiveSocialAdapters() {
  return listSocialAdapters().filter((a) => a.isLive);
}

function bootstrap() {
  if (adapters.size > 0) return;
  registerSocialAdapter(instagramAdapter);
  registerSocialAdapter(facebookAdapter);
  for (const adapter of comingSoonAdapters) {
    registerSocialAdapter(adapter);
  }
}

bootstrap();

export type {
  SocialProviderAdapter,
  SocialProviderId,
  PublishPayload,
  PublishResult,
  SocialAccountRef,
  OAuthExchangeResult,
} from "./types";
