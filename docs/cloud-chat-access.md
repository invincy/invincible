# Invincible Cloud Chat

Open /invincible/ai/access/ signed in with Google to copy the owner's Firebase UID. The UID is displayed even before the callable is available. From the current repository run `node scripts/deploy-cloud-chat.cjs` with Firebase CLI authenticated for life-by-adichimp. Keep functions/.env.life-by-adichimp local. Preserve the same INVINCIBLE_AI_OWNER_UID in future deployment environments. The existing OPENAI_API_KEY secret is still required. Check any existing AI_PROVIDER and OPENAI_MODEL overrides before deploying.

Only the configured owner may look up an existing Firebase sign-in by email, grant Trusted access (1–100 messages/day, suggested 10) or revoke it with Regular. The default is off. Google sign-in with verified email is required. The owner has 100/day. All accounts share 150/day including the owner. Each accepted chat consumes one slot before model or tool work, including failed calls. Counters reset by date in Asia/Kolkata. A turn can involve multiple model calls, each capped at 2048 output tokens. This is not a monetary cap. No controls here affect other endpoints, local AI, media, voiceover or Creator. CRM editor permission alone grants no chat access.

Counters and roles live in server-only invincibleAiDays and invincibleAiAccess, outside user-writable paths. No Firestore rules deployment is needed for chat. Deploy the separate reviewed rules for LIC self-service colours. Test owner, regular, trusted and revoked access after deploying. A missing owner setting disables chat. The runtime identity needs Firebase Auth user lookup permission for the email tool.

Local quota tests use a serialized transaction fixture. They do not verify live Firebase credentials or billing.
