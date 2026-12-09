# Social provider adapters

Phase 1 ships only the TypeScript contracts and registry.

- Implement `SocialProviderAdapter` for each network.
- Register adapters via `registerSocialAdapter`.
- Do not report connect or publish success without a live provider integration.
