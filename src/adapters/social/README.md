# Social provider adapters

Phase 2 implements **real** Meta adapters:

- `meta/instagram.ts` — Instagram Content Publishing (image) via Facebook Login
- `meta/facebook.ts` — Facebook Page photo/feed publish
- `coming-soon.ts` — X, LinkedIn, TikTok, YouTube, Pinterest, Threads (UI only)

## Rules

- Register adapters via `registerSocialAdapter` (bootstrapped in `index.ts`).
- Never report connect or publish success without a live provider response.
- Access tokens are encrypted at rest (`TOKEN_ENCRYPTION_KEY`); never log them.
- Missing `META_APP_*` / encryption / S3 env must return clear errors, not fake success.
