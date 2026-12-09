import { siteConfig } from "@/config/site";

export const META_GRAPH_VERSION = "v21.0";
export const META_GRAPH_BASE = `https://graph.facebook.com/${META_GRAPH_VERSION}`;
export const META_OAUTH_DIALOG = `https://www.facebook.com/${META_GRAPH_VERSION}/dialog/oauth`;

export type MetaEnv = {
  appId: string;
  appSecret: string;
  redirectUri: string;
  isConfigured: boolean;
};

export function getMetaEnv(): MetaEnv {
  const appId = process.env.META_APP_ID?.trim() ?? "";
  const appSecret = process.env.META_APP_SECRET?.trim() ?? "";
  const redirectUri =
    process.env.META_OAUTH_REDIRECT_URI?.trim() ||
    `${siteConfig.url.replace(/\/$/, "")}/api/oauth/meta/callback`;

  return {
    appId,
    appSecret,
    redirectUri,
    isConfigured: Boolean(appId && appSecret),
  };
}

export function metaConfigErrorMessage() {
  return "Meta is not configured. Set META_APP_ID, META_APP_SECRET, and META_OAUTH_REDIRECT_URI (or NEXT_PUBLIC_APP_URL for the default callback).";
}

/** Scopes for Instagram Content Publishing via Facebook Login. */
export const META_INSTAGRAM_SCOPES = [
  "pages_show_list",
  "pages_read_engagement",
  "pages_manage_posts",
  "instagram_basic",
  "instagram_content_publish",
] as const;

/** Scopes for Facebook Page publishing. */
export const META_FACEBOOK_SCOPES = [
  "pages_show_list",
  "pages_read_engagement",
  "pages_manage_posts",
] as const;

export function scopesForProvider(provider: "meta_instagram" | "meta_facebook") {
  return provider === "meta_instagram"
    ? [...META_INSTAGRAM_SCOPES]
    : [...META_FACEBOOK_SCOPES];
}
