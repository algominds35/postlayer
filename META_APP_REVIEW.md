# Meta App Review — PostLayer

Living checklist for submitting Instagram + Facebook permissions. **Do not mark review-ready until live connect + publish is verified with real credentials.**

## What PostLayer is

PostLayer is third-party **social publishing infrastructure**. Businesses and developers connect their own Instagram professional accounts and Facebook Pages, then publish content they own through PostLayer’s dashboard (and later a unified API). PostLayer does **not** scrape public content, spam, or post on behalf of users who have not completed Facebook Login and granted Page/IG permissions.

## App setup

1. Create a Meta app at [developers.facebook.com](https://developers.facebook.com/).
2. Add products: **Facebook Login for Business**, **Instagram** (Instagram API with Facebook Login).
3. App type: Business.
4. Apply SQL migrations `001_initial_schema.sql` and `002_phase2_meta.sql` in Supabase.
5. Deploy PostLayer with HTTPS (required for OAuth redirects and callbacks).

## Environment variables

| Variable | Purpose |
| --- | --- |
| `META_APP_ID` | Meta App ID |
| `META_APP_SECRET` | Meta App Secret (server only) |
| `META_OAUTH_REDIRECT_URI` | Exact OAuth redirect URI |
| `TOKEN_ENCRYPTION_KEY` | AES-256-GCM key for tokens at rest |
| `NEXT_PUBLIC_APP_URL` | Public site origin |
| `SUPABASE_*` | Auth + DB |
| `S3_*` | Media hosting for public `image_url` |

See `.env.example` for names only (no secrets).

## Redirect & callback URLs

Register these exact HTTPS URLs in the Meta App Dashboard:

| Use | Path |
| --- | --- |
| Valid OAuth redirect URI | `{APP_URL}/api/oauth/meta/callback` |
| Deauthorize callback | `{APP_URL}/api/meta/deauthorize` |
| Data deletion request URL | `{APP_URL}/api/meta/data-deletion` |

Also publish:

- Privacy policy: `{APP_URL}/privacy`
- Terms: `{APP_URL}/terms`
- User data deletion instructions: `{APP_URL}/data-deletion`
- Deletion status: `{APP_URL}/data-deletion/status?code=…`

## Permissions & justifications

| Permission | Justification |
| --- | --- |
| `pages_show_list` | List Facebook Pages the user manages so they can choose which Page to connect. |
| `pages_read_engagement` | Required with Instagram Content Publishing via Facebook Login; also used to confirm Page linkage. |
| `pages_manage_posts` | Publish photos/text as the selected Facebook Page when the user triggers publish in PostLayer. |
| `instagram_basic` | Read Instagram professional account identity (username, id) for account selection and display. |
| `instagram_content_publish` | Create image containers and publish to the user’s Instagram professional account when they request it. |

Optional later (Business Manager–linked Pages): `business_management`, `ads_management` / `ads_read` per Meta’s IG publish docs.

## Screencast / reviewer instructions

Provide a demo user that:

1. Owns a Facebook Page linked to an Instagram Business/Creator account.
2. Can log into PostLayer (email/password).
3. Opens **Dashboard → Connected Accounts → Connect** for Instagram and/or Facebook.
4. Completes Facebook Login, grants listed permissions, selects Page/IG accounts.
5. Opens **Create Post**, supplies a **public HTTPS image URL** (and caption), publishes.
6. Shows the resulting IG media / Facebook Page post in-product or on the network.

State clearly: PostLayer only publishes content the connected business user submits; tokens are encrypted at rest; disconnect and Meta deauthorize clear tokens.

## Test notes (this repo)

Without `META_APP_*` / `TOKEN_ENCRYPTION_KEY` / live Supabase / S3:

- UI shows configuration errors.
- Unit tests cover encryption, signed_request verification, adapter mocks.
- **Live OAuth and publish are untested** until credentials exist.

## App Review blockers (current)

1. Production HTTPS domain with Meta app in Live mode.
2. Verified end-to-end connect + IG image publish + FB Page publish.
3. Public media URLs (S3 public base or equivalent) for Instagram `image_url`.
4. Completed privacy/terms URLs on the live domain.
5. Screencast + test credentials for Meta reviewers.
6. Advanced Access for permissions when leaving development/role users.
