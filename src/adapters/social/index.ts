import type { SocialProviderAdapter, SocialProviderId } from "./types";

/**
 * Registry for future provider adapters (Meta, etc.).
 * Phase 1 ships the contract only — no live OAuth or publishing.
 */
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

export type { SocialProviderAdapter, SocialProviderId } from "./types";
