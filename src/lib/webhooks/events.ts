export const WEBHOOK_EVENTS = [
  "post.scheduled",
  "post.published",
  "post.failed",
  "post.canceled",
  "account.disconnected",
] as const;

export type WebhookEvent = (typeof WEBHOOK_EVENTS)[number];
