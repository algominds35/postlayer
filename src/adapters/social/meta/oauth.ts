import {
  META_GRAPH_BASE,
  META_OAUTH_DIALOG,
  getMetaEnv,
  metaConfigErrorMessage,
  scopesForProvider,
} from "@/lib/meta/env";
import { metaGraphRequest } from "./graph";
import type { MetaPageCandidate, MetaTokenExchange, MetaUserProfile } from "./types";

export function buildMetaAuthorizationUrl(input: {
  provider: "meta_instagram" | "meta_facebook";
  state: string;
  redirectUri?: string;
  rerequest?: boolean;
}) {
  const env = getMetaEnv();
  if (!env.isConfigured) {
    throw new Error(metaConfigErrorMessage());
  }

  const url = new URL(META_OAUTH_DIALOG);
  url.searchParams.set("client_id", env.appId);
  url.searchParams.set("redirect_uri", input.redirectUri ?? env.redirectUri);
  url.searchParams.set("state", input.state);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", scopesForProvider(input.provider).join(","));
  if (input.rerequest) {
    url.searchParams.set("auth_type", "rerequest");
  }
  return url.toString();
}

export async function exchangeCodeForUserToken(
  code: string,
  redirectUri?: string,
): Promise<MetaTokenExchange> {
  const env = getMetaEnv();
  if (!env.isConfigured) throw new Error(metaConfigErrorMessage());

  const data = await metaGraphRequest<{
    access_token: string;
    expires_in?: number;
    token_type?: string;
  }>("/oauth/access_token", {
    searchParams: {
      client_id: env.appId,
      client_secret: env.appSecret,
      redirect_uri: redirectUri ?? env.redirectUri,
      code,
    },
  });

  return {
    accessToken: data.access_token,
    expiresIn: data.expires_in,
    tokenType: data.token_type,
  };
}

export async function exchangeForLongLivedUserToken(
  shortLivedToken: string,
): Promise<MetaTokenExchange> {
  const env = getMetaEnv();
  if (!env.isConfigured) throw new Error(metaConfigErrorMessage());

  const data = await metaGraphRequest<{
    access_token: string;
    expires_in?: number;
    token_type?: string;
  }>("/oauth/access_token", {
    searchParams: {
      grant_type: "fb_exchange_token",
      client_id: env.appId,
      client_secret: env.appSecret,
      fb_exchange_token: shortLivedToken,
    },
  });

  return {
    accessToken: data.access_token,
    expiresIn: data.expires_in,
    tokenType: data.token_type,
  };
}

export async function fetchMetaUser(accessToken: string): Promise<MetaUserProfile> {
  return metaGraphRequest<MetaUserProfile>("/me", {
    accessToken,
    searchParams: { fields: "id,name" },
  });
}

type PagesResponse = {
  data?: Array<{
    id: string;
    name: string;
    access_token: string;
    instagram_business_account?: {
      id: string;
      username?: string;
      profile_picture_url?: string;
    };
  }>;
};

export async function discoverMetaPages(
  userAccessToken: string,
): Promise<MetaPageCandidate[]> {
  const data = await metaGraphRequest<PagesResponse>("/me/accounts", {
    accessToken: userAccessToken,
    searchParams: {
      fields:
        "id,name,access_token,instagram_business_account{id,username,profile_picture_url}",
      limit: "100",
    },
  });

  return (data.data ?? []).map((page) => ({
    pageId: page.id,
    pageName: page.name,
    pageAccessToken: page.access_token,
    igUserId: page.instagram_business_account?.id,
    igUsername: page.instagram_business_account?.username,
    igAvatarUrl: page.instagram_business_account?.profile_picture_url ?? null,
  }));
}

/** Debug helper that never returns the token itself. */
export function redactToken(_token: string) {
  return "[redacted]";
}

export function longLivedExpiryIso(expiresInSeconds?: number) {
  if (!expiresInSeconds || expiresInSeconds <= 0) return null;
  return new Date(Date.now() + expiresInSeconds * 1000).toISOString();
}

export { META_GRAPH_BASE };
