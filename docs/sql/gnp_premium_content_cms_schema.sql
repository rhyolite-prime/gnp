-- =============================================================================
-- Graphic NewsPlus — Premium Content CMS
-- PostgreSQL schema for admin-authored Premium Content records.
--
-- This is a target persistence schema for the Nuxt CMS contract. It is not
-- currently wired to the in-process demo store; integrate it through the API's
-- normal migration and repository layer before applying in production.
--
-- Safe to re-run. Timestamps are stored in UTC (timestamptz).
-- =============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Used by the content_type constraint to validate the selected newspaper pages.
CREATE OR REPLACE FUNCTION public.gnp_valid_premium_content_pages(pages integer[])
RETURNS boolean
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
AS $$
    SELECT COALESCE(
        cardinality(pages) BETWEEN 1 AND 200
        AND cardinality(pages) = (SELECT COUNT(DISTINCT u.page) FROM unnest(pages) AS u(page))
        AND NOT EXISTS (
            SELECT 1 FROM unnest(pages) AS u(page)
            WHERE u.page IS NULL OR u.page < 1 OR u.page > 1000
        ),
        false
    );
$$;

CREATE TABLE IF NOT EXISTS public.premium_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Copy and category targeting shown in the Premium Content inbox.
    subject VARCHAR(200) NOT NULL CHECK (length(btrim(subject)) > 0),
    preview VARCHAR(400) NOT NULL DEFAULT '',
    body_text TEXT NOT NULL DEFAULT '',
    category_ids TEXT[] NOT NULL,

    -- Legacy text/PDF/image notices and newspaper-page-based Premium Content.
    content_type VARCHAR(16) NOT NULL DEFAULT 'text'
        CHECK (content_type IN ('text', 'pdf', 'image', 'newspaper')),
    asset_url TEXT NOT NULL DEFAULT '',
    asset_name VARCHAR(255) NOT NULL DEFAULT '',
    asset_mime_type VARCHAR(100) NOT NULL DEFAULT '',
    asset_size BIGINT NOT NULL DEFAULT 0 CHECK (asset_size >= 0 AND asset_size <= 20971520),

    -- Newspaper edition references are kept as strings because the edition
    -- catalogue is owned by a separate service/database.
    edition_id VARCHAR(160) NOT NULL DEFAULT '',
    edition_unique_id VARCHAR(160) NOT NULL DEFAULT '',
    edition_title VARCHAR(240) NOT NULL DEFAULT '',
    publication_name VARCHAR(160) NOT NULL DEFAULT '',
    publication_date DATE,
    page_numbers INTEGER[] NOT NULL DEFAULT ARRAY[]::INTEGER[],
    notes VARCHAR(8000) NOT NULL DEFAULT '',

    source_name VARCHAR(160) NOT NULL DEFAULT '',
    source_url TEXT NOT NULL DEFAULT '',

    status VARCHAR(16) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'scheduled', 'published', 'archived')),
    scheduled_at TIMESTAMPTZ,
    published_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT ck_premium_content_categories_valid CHECK (
        cardinality(category_ids) > 0
        AND category_ids <@ ARRAY[
            'vacancy', 'for_sale', 'auctions', 'tender', 'press_releases',
            'expression_of_interest', 'procurement_notice', 'invitation_for_tenders'
        ]::TEXT[]
    ),
    CONSTRAINT ck_premium_content_newspaper_fields CHECK (
        (content_type = 'newspaper'
            AND length(btrim(edition_id)) > 0
            AND length(btrim(edition_unique_id)) > 0
            AND length(btrim(edition_title)) > 0
            AND length(btrim(publication_name)) > 0
            AND public.gnp_valid_premium_content_pages(page_numbers)
            AND length(btrim(notes)) > 0)
        OR
        (content_type <> 'newspaper' AND cardinality(page_numbers) = 0)
    ),
    CONSTRAINT ck_premium_content_text_body CHECK (
        content_type <> 'text' OR length(btrim(body_text)) > 0
    ),
    CONSTRAINT ck_premium_content_uploaded_asset CHECK (
        (content_type NOT IN ('pdf', 'image'))
        OR (
            asset_url LIKE '/api/v1/cms/premium-content/assets/%'
            AND length(btrim(asset_name)) > 0
            AND asset_size > 0
            AND ((content_type = 'pdf' AND lower(asset_mime_type) = 'application/pdf')
                OR (content_type = 'image' AND lower(asset_mime_type) IN ('image/jpeg', 'image/png', 'image/webp')))
        )
    ),
    CONSTRAINT ck_premium_content_schedule CHECK (
        (status = 'scheduled' AND scheduled_at IS NOT NULL)
        OR (status <> 'scheduled' AND scheduled_at IS NULL)
    ),
    CONSTRAINT ck_premium_content_published_at CHECK (
        (status = 'published' AND published_at IS NOT NULL)
        OR (status <> 'published' AND published_at IS NULL)
    ),
    CONSTRAINT ck_premium_content_source_url CHECK (
        source_url = '' OR source_url ~* '^https?://'
    )
);

-- The CMS feed filters by category membership and published status.
CREATE INDEX IF NOT EXISTS idx_premium_content_categories
    ON public.premium_content USING GIN (category_ids);
CREATE INDEX IF NOT EXISTS idx_premium_content_status_updated
    ON public.premium_content (status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_premium_content_published_at
    ON public.premium_content (published_at DESC)
    WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_premium_content_schedule
    ON public.premium_content (scheduled_at)
    WHERE status = 'scheduled';
CREATE INDEX IF NOT EXISTS idx_premium_content_edition
    ON public.premium_content (edition_id)
    WHERE content_type = 'newspaper';

CREATE OR REPLACE FUNCTION public.gnp_touch_premium_content_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_premium_content_updated_at ON public.premium_content;
CREATE TRIGGER trg_premium_content_updated_at
    BEFORE UPDATE ON public.premium_content
    FOR EACH ROW EXECUTE FUNCTION public.gnp_touch_premium_content_updated_at();

COMMENT ON TABLE public.premium_content IS
    'Admin-authored Premium Content notices, including newspaper edition/page access and legacy text/PDF/image content.';
COMMENT ON COLUMN public.premium_content.category_ids IS
    'Stable premium category keys from the CMS; GIN-indexed for category feed matching.';
COMMENT ON COLUMN public.premium_content.page_numbers IS
    'Selected newspaper PDF page numbers; unique integers from 1 to 1000, at most 200 per notice.';

COMMIT;
