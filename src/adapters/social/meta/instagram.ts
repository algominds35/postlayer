import type {
  PublishPayload,
  PublishResult,
  SocialAccountRef,
  SocialProviderAdapter,
} from "../types";
import { MetaGraphError, metaGraphRequest, sleep } from "./graph";
import {
  buildMetaAuthorizationUrl,
  discoverMetaPages,
  exchangeCodeForUserToken,
  exchangeForLongLivedUserToken,
  fetchMetaUser,
  longLivedExpiryIso,
} from "./oauth";

async function waitForContainerReady(
  containerId: string,
  accessToken: string,
  attempts = 12,
) {
  for (let i = 0; i < attempts; i += 1) {
    const status = await metaGraphRequest<{
      status_code?: string;
      status?: string;
    }>(`/${containerId}`, {
      accessToken,
      searchParams: { fields: "status_code,status" },
    });
    const code = status.status_code ?? status.status;
    if (code === "FINISHED") return;
    if (code === "ERROR" || code === "EXPIRED") {
      throw new MetaGraphError(
        `Instagram media container entered ${code} state`,
        400,
      );
    }
    await sleep(2000);
  }
  throw new MetaGraphError(
    "Timed out waiting for Instagram media container to finish processing",
    408,
  );
}

export const instagramAdapter: SocialProviderAdapter = {
  id: "meta_instagram",
  displayName: "Instagram",
  isLive: true,

  async getAuthorizationUrl(state, redirectUri) {
    return buildMetaAuthorizationUrl({
      provider: "meta_instagram",
      state,
      redirectUri,
    });
  },

  async exchangeCode(code, redirectUri) {
    const shortLived = await exchangeCodeForUserToken(code, redirectUri);
    const longLived = await exchangeForLongLivedUserToken(shortLived.accessToken);
    const user = await fetchMetaUser(longLived.accessToken);
    const pages = await discoverMetaPages(longLived.accessToken);
    const accounts: SocialAccountRef[] = pages
      .filter((p) => p.igUserId)
      .map((p) => ({
        provider: "meta_instagram" as const,
        externalAccountId: p.igUserId!,
        displayName: p.igUsername ? `@${p.igUsername}` : p.pageName,
        avatarUrl: p.igAvatarUrl ?? null,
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
      if (!imageUrl) {
        return {
          success: false,
          errorCode: "media_required",
          errorMessage:
            "Instagram image publish requires mediaUrls[0] to be a publicly reachable HTTPS image URL.",
        };
      }

      const container = await metaGraphRequest<{ id: string }>(
        `/${account.externalAccountId}/media`,
        {
          method: "POST",
          accessToken,
          form: true,
          body: {
            image_url: imageUrl,
            caption: payload.text ?? "",
          },
        },
      );

      await waitForContainerReady(container.id, accessToken);

      const published = await metaGraphRequest<{ id: string }>(
        `/${account.externalAccountId}/media_publish`,
        {
          method: "POST",
          accessToken,
          form: true,
          body: { creation_id: container.id },
        },
      );

      let permalink: string | undefined;
      try {
        const media = await metaGraphRequest<{ permalink?: string }>(
          `/${published.id}`,
          {
            accessToken,
            searchParams: { fields: "permalink" },
          },
        );
        permalink = media.permalink;
      } catch {
        // Permalink is optional.
      }

      return {
        success: true,
        externalPostId: published.id,
        permalink,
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
        errorCode: "instagram_publish_failed",
        errorMessage:
          err instanceof Error ? err.message : "Instagram publish failed",
      };
    }
  },
};
