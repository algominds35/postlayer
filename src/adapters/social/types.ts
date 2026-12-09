/**
 * Reserved social provider adapter contracts for Phase 2+.
 * Do not invent connected accounts or publish success here.
 */

export type SocialProviderId =
  | "meta_instagram"
  | "meta_facebook"
  | "x"
  | "linkedin"
  | "tiktok"
  | "youtube"
  | "pinterest"
  | "threads";

export type SocialAccountRef = {
  provider: SocialProviderId;
  externalAccountId: string;
  displayName: string;
  avatarUrl?: string | null;
};

export type PublishPayload = {
  text?: string;
  mediaUrls?: string[];
  scheduledAt?: string | null;
  metadata?: Record<string, unknown>;
};

export type PublishResult = {
  success: true;
  externalPostId: string;
  permalink?: string;
} | {
  success: false;
  errorCode: string;
  errorMessage: string;
};

export interface SocialProviderAdapter {
  id: SocialProviderId;
  displayName: string;
  /** OAuth connect — Phase 2 */
  getAuthorizationUrl(state: string, redirectUri: string): Promise<string>;
  exchangeCode(code: string, redirectUri: string): Promise<{
    accessToken: string;
    refreshToken?: string;
    expiresAt?: string;
    accounts: SocialAccountRef[];
  }>;
  publish(
    accessToken: string,
    account: SocialAccountRef,
    payload: PublishPayload,
  ): Promise<PublishResult>;
}
