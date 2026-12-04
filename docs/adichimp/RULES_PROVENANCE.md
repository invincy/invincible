# AdiChimp rules provenance: staged transition

This is a proposed transition; the existing upload bundle and Studio brief remain in use until a tested replacement is shipped.

For a new film, read the needed rules from an accessible GitHub commit, record its full 40-character SHA as `context.repositoryCommit` in the editorial brief, and keep the existing context version and source hash. If the repository cannot be read, say so and use an identified snapshot rather than claiming a live fetch. For an existing film, continue using the recorded context and commit unless the owner explicitly requests an upgrade. Older briefs without a commit remain valid; do not guess their provenance.

For script research, consult PLAYBOOK and LESSONS_LEARNED; for direction, consult DIRECTION and the map standard when applicable. Follow AGENTS.md and any task-specific repository instructions in every applicable phase. User instructions take precedence over defaults.

The editorial brief is a planning sidecar, not a Studio manifest. Native validation and scene patches keep their existing contracts. Portrait framing and map imagery are profile choices, not universal constraints. Voice defaults remain overridable. Record 48-hour and seven-day observations with their data sources and windows; distinguish observations from hypotheses. No automatic analytics collection is implied.

Before changing the Project setup, plugin packaging, validators or deployed backend, verify actual access, existing behaviour, current schema compatibility and preserve existing OAuth identity. Regenerate and test the context bundle before distributing schema changes.
