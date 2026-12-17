# Invincible cloud AI access

Sign in with Google at /invincible/ai/access/. The owner is pinned by INVINCIBLE_AI_OWNER_UID. Set INVINCIBLE_AI_SECOND_EMAIL to one verified Google address in the private deployment environment. Keep both values outside source control. If the second setting is absent only the owner can spend. Previously trusted accounts outside this pair cannot spend. Removing a user from a shared workspace does not revoke AI access.

The owner can disable the second account by saving Regular. This writes a denial that survives sign-out. Trusted restores a daily quota of 1–100. The second account starts at 10 requests per IST day unless an explicit policy already exists. The owner has 100. The shared ceiling is 150. An accepted chat or Creator OpenAI operation counts once, including failed generations. These are request limits, not a currency budget. Creator still requires project access. Voice generation keeps its separate owner-only check.

Deploy the three functions together with the existing OpenAI secret. Keep the project-specific functions environment file out of Git. Run node --test functions/test/ai-quota.test.js before deploying. The top-level invincibleAiDays and invincibleAiAccess collections must stay server-only. No change to LIC sharing or Learn is required.


Local quota tests use a serialized transaction fixture. They do not verify live Firebase credentials or billing.
