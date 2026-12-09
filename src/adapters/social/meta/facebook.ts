import type {
  PublishPayload,
  PublishResult,
  SocialAccountRef,
  SocialProviderAdapter,
} from "../types";
import { MetaGraphError, metaGraphRequest } from "./graph";
import {
  buildMetaAuthorizationUrl,
  discoverMetaPages,
  exchangeCodeForUserToken,
  exchangeForLongLivedUserToken,
  fetchMetaUser,
  longLivedExpiryIso,
} from "./oauth";

export const facebookAdapter: SocialProviderAdapter = {
  id: "meta_facebook",
  displayName: "Facebook Pages",
  isLive: true,

  async getAuthorizationUrl(state, redirectUri) {
    return buildMetaAuthorizationUrl({
      provider: "meta_facebook",
      state,
      redirectUri,
    });
  },

  async exchangeCode(code, redirectUri) {
    const shortLived = await exchangeCodeForUserToken(code, redirectUri);
    const longLived = await exchangeForLongLivedUserToken(shortLived.accessToken);
    const user = await fetchMetaUser(longLived.accessToken);
    const pages = await discoverMetaPages(longLived.accessToken);
    const accounts: SocialAccountRef[] = pages.map((p) => ({
      provider: "meta_facebook",
      externalAccountId: p.pageId,
      displayName: p.pageName,
      avatarUrl: null,
    }));

    return {
      accessToken: longLived.accessToken,
      expiresAt: longLivedExpiryIso(longLived.expiresIn) ?? undefined,
      accounts,
      metaUserId: user.id,
    };
  },

  async publish(accessToken, account, payload): Promise<PublishResult> {
    try {
      const imageUrl = payload.mediaUrls?.[0];

      if (imageUrl) {
        const photo = await metaGraphRequest<{ id: string; post_id?: string }>(
          `/${account.externalAccountId}/photos`,
          {
            method: "POST",
            accessToken,
            form: true,
            body: {
              url: imageUrl,
              caption: payload.text ?? "",
              published: "true",
            },
          },
        );

        return {
          success: true,
          externalPostId: photo.post_id ?? photo.id,
        };
      }

      if (!payload.text?.trim()) {
        return {
          success: false,
          errorCode: "content_required",
          errorMessage:
            "Facebook Page publish requires text and/or mediaUrls[0].",
        };
      }

      const post = await metaGraphRequest<{ id: string }>(
        `/${account.externalAccountId}/feed`,
        {
          method: "POST",
          accessToken,
          form: true,
          body: { message: payload.text },
        },
      );

      return {
        success: true,
        externalPostId: post.id,
      };
    } catch (err) {
      if (err instanceof MetaGraphError) {
        return {
          success: false,
          errorCode: `meta_${err.code ?? err.status}`,
          errorMessage: err.message,
        };
      }
      return {
        success: false,
        errorCode: "facebook_publish_failed",
        errorMessage:
          err instanceof Error ? err.message : "Facebook publish failed",
      };
    }
  },
};
