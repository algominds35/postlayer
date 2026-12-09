/**
 * Social provider adapter contracts.
 * Do not invent connected accounts or publish success.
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

export type PublishResult =
  | {
      success: true;
      externalPostId: string;
      permalink?: string;
    }
  | {
      success: false;
      errorCode: string;
      errorMessage: string;
    };

export type OAuthExchangeResult = {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: string;
  accounts: SocialAccountRef[];
  /** Meta app-scoped user id when applicable */
  metaUserId?: string;
};

export interface SocialProviderAdapter {
  id: SocialProviderId;
  displayName: string;
  /** false for coming-soon platforms */
  isLive: boolean;
  getAuthorizationUrl(state: string, redirectUri: string): Promise<string>;
  exchangeCode(code: string, redirectUri: string): Promise<OAuthExchangeResult>;
  publish(
    accessToken: string,
    account: SocialAccountRef,
    payload: PublishPayload,
  ): Promise<PublishResult>;
}
