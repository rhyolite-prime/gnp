# Graphic Mail PostgreSQL schema

The runnable, idempotent DDL is in [`sql/gnp_graphic_mail_schema.sql`](sql/gnp_graphic_mail_schema.sql). It targets the existing `public.users(id UUID)` reader identity used by `gnp-api`; verify the deployed user table before applying it. The migration is intended to run in the backend repository's normal migration process, not from the browser or Nuxt app.

## Data model

- `graphic_mail_subscriptions` records payment status, GHS monthly amount, dates, and payment reference. A partial unique index allows at most one pending or active subscription per reader while preserving history.
- `graphic_mail_subscription_categories` stores the reader's selected premium category keys. Keys match the frontend IDs: `vacancy`, `for_sale`, `auctions`, `tender`, `press_releases`, `expression_of_interest`, `procurement_notice`, and `invitation_for_tenders`.
- `graphic_mail_messages` stores the canonical email-like notice body, sender, schedule/send state, and source content reference/URL.
- `graphic_mail_message_categories` supports notices matching one or more alert categories.
- `graphic_mail_deliveries` creates the per-reader inbox record. Nullable `read_at`, `starred_at`, `archived_at`, and `trashed_at` support inbox folders without duplicating message bodies.
- `graphic_mail_delivery_events` provides an optional audit trail for delivery and mailbox actions.

## Delivery and access rules

1. Create or update the subscription and its category rows as one transaction after checkout; only set status to `active` after verifying payment with the configured provider.
2. When a published message matches a reader's active categories, insert one delivery row per `(user_id, message_id)`; use `ON CONFLICT (user_id, message_id) DO NOTHING` to make fan-out idempotent.
3. Every inbox API query must scope by the authenticated `user_id`; check an active subscription before returning premium message bodies. Never accept a user ID from the request body as the access boundary.
4. Update mailbox state on the delivery row and record an event in the same transaction. `read_at`/`starred_at` are set to `NOW()` when enabled and reset to `NULL` when disabled.
5. Sanitize any authored HTML before storing/rendering `body_html`; `body_text` remains the safe plain-text fallback. Validate source links server-side.

The current Nuxt UI loads existing archive search results and has clearly labelled fictional fixtures as a demo fallback. These tables are a backend persistence design; the repository does not yet contain a PostgreSQL connection or mail-delivery API implementation.
