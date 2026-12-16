# Premium Content CMS

The admin UI is available at `/admin/content-management/premium-content` under **Content → Premium Content**. It supports creating/editing text notices, PDF documents, or images, category targeting, search and filtering, draft/publish/archive actions, and scheduled publication. Scheduled items are promoted to published the next time the CMS or inbox feed is read after their scheduled time. In Graphic Mail, text details render as readable copy, PDFs open in an embedded viewer with a new-tab fallback, and images display inline.

## Local Nuxt API contract

- `GET /api/v1/cms/premium-content` — list CMS records and status counts.
- `POST /api/v1/cms/premium-content/assets` — multipart upload (`file` field) for a PDF or JPEG/PNG/WebP image; returns the asset URL and metadata.
- `GET /api/v1/cms/premium-content/assets/:assetKey` — serve a stored PDF/image inline.
- `POST /api/v1/cms/premium-content` — create a notice.
- `PUT /api/v1/cms/premium-content/:id` — update a notice.
- `POST /api/v1/cms/premium-content/:id/status` — change lifecycle status.
- `DELETE /api/v1/cms/premium-content/:id` — delete a notice.
- `GET /api/v1/cms/premium-content/feed?categoryIds=vacancy,tender` — return published notices matching selected categories to the Graphic Mail inbox.

The authoring payload uses `subject`, `preview`, `bodyText`, `contentType`, `assetUrl`, `assetName`, `assetMimeType`, `assetSize`, `categoryIds`, `sourceName`, `sourceUrl`, `status`, and `scheduledAt`. `contentType` is `text`, `pdf`, or `image`; PDF/image records require uploaded asset metadata, and text details are required only for `text`. Uploads are limited to 20 MiB, accept PDF/JPEG/PNG/WebP, and are signature-checked against their file extensions and MIME types. Files are stored locally under `.data/premium-content-assets` by default (override with `NUXT_PREMIUM_CONTENT_ASSET_DIR`); ensure that directory is persisted in deployment. Only the eight premium category IDs are accepted. Source URLs are restricted to HTTP(S).

## Persistence and delivery boundary

This repository's Nuxt endpoints use a process-memory store, following the existing mock CMS pattern. Records will disappear when the server process restarts and are not yet written to PostgreSQL. The schema in `docs/sql/gnp_graphic_mail_schema.sql` is the target backend model; when it is wired into `gnp-api`, map CMS lifecycle states as `draft → draft`, `scheduled → queued`, `published → sent`, and `archived → cancelled`.

The inbox feed currently filters published notices by the reader's locally stored category selection. Persistent delivery rows, authenticated subscription entitlement checks, recipient fan-out, and production admin API authorization must be implemented in the backend before this prototype is used for real premium content.
