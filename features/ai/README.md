# WinMax AI modules

The AI platform is intentionally isolated from dashboard and storefront code.

Standalone authenticated routes live under `/ai` and use their own `AiShell`.
They do not import `DashboardShell` and are not mounted in storefront routes.

## Modules

- `features/ai`: provider-neutral core, provider adapters, request tracking, auth context, and shared provider UI.
- `features/ai-content`: Content Studio UI, validation, prompts, and generation service.
- `features/ai-image`: Image Studio UI, validation, generation, and Supabase Storage persistence.
- `features/ai-assistant`: persistent conversations, messages, and reusable assistant UI.
- `features/ai-analytics`: usage aggregation and reusable analytics UI.

## API

- `POST /api/ai/content`
- `POST /api/ai/images`
- `POST /api/ai/assistant`
- `GET /api/ai/analytics`
- `GET /api/ai/providers`

## Standalone studios

- `/ai/content`
- `/ai/images`
- `/ai/assistant`
- `/ai/analytics`

Every endpoint requires the existing Supabase session, resolves the merchant's
store, applies store-scoped rate limits, and relies on RLS. Provider secrets are
read only on the server.

## Adding a provider

1. Implement `AiProvider` under `features/ai/core/providers`.
2. Add its server-only environment reader in `core/config.ts`.
3. Register it in `core/provider-registry.ts`.
4. Declare its capabilities so unsupported operations fail before an API call.

Feature services do not depend on provider-specific response formats.
