# Premium Content CMS

The admin UI is available at `/admin/content-management/premium-content` under **Content → Premium Content**. The creation wizard selects a newspaper edition, marks one or more PDF page numbers, then adds a headline, reader guidance notes, category targeting, and publication timing. Scheduled items are promoted to published the next time the CMS or inbox feed is read after their scheduled time. In Graphic Mail, each item links to `/newspapers/:editionId/open?premiumContentId=:id`; that reading context exposes navigation only for its selected pages. Opening an edition without a premium-content ID keeps the regular full-edition reader behavior. Legacy text/PDF/image notices remain supported for existing records.

## Local Nuxt API contract

- `GET /api/v1/cms/premium-content` — list CMS records and status counts.
- `POST /api/v1/cms/premium-content/assets` — multipart upload (`file` field) for a PDF or JPEG/PNG/WebP image; returns the asset URL and metadata.
- `GET /api/v1/cms/premium-content/assets/:assetKey` — serve a stored PDF/image inline.
- `POST /api/v1/cms/premium-content` — create a notice.
- `PUT /api/v1/cms/premium-content/:id` — update a notice.
- `POST /api/v1/cms/premium-content/:id/status` — change lifecycle status.
- `DELETE /api/v1/cms/premium-content/:id` — delete a notice.
- `GET /api/v1/cms/premium-content/feed?categoryIds=vacancy,tender` — return published notices matching selected categories to the Graphic Mail inbox.
- `GET /api/v1/cms/premium-content/reader/:id` — return one published item for the newspaper reader context.

The authoring payload includes `editionId`, `editionUniqueId`, `editionTitle`, `publicationName`, `publicationDate`, `pageNumbers`, and `notes` for newspaper-based premium content, alongside `subject`, `preview`, `categoryIds`, `status`, and `scheduledAt`. Page numbers are unique positive integers (maximum 200 selected pages per item). `contentType: newspaper` requires an edition, at least one selected page, and reader notes. Legacy `text`, `pdf`, and `image` payloads remain supported; their uploaded PDF/image assets are limited to 20 MiB and stored under `.data/premium-content-assets` by default.

## Persistence and delivery boundary

This repository's Nuxt endpoints use a process-memory store, following the existing mock CMS pattern. Records will disappear when the server process restarts and are not yet written to PostgreSQL. `docs/sql/gnp_premium_content_cms_schema.sql` defines the target table for CMS authoring records; `docs/sql/gnp_graphic_mail_schema.sql` separately defines subscriptions and per-reader inbox delivery. These schemas are not wired into the Nuxt store. When connecting the CMS to the backend delivery model, map lifecycle states as `draft → draft`, `scheduled → queued`, `published → sent`, and `archived → cancelled`.

The inbox feed currently filters published notices by the reader's locally stored category selection. Persistent delivery rows, authenticated subscription entitlement checks, recipient fan-out, and production admin API authorization must be implemented in the backend before this prototype is used for real premium content.
