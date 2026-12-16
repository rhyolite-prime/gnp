-- =============================================================================
-- Graphic NewsPlus — Graphic Mail / Premium Content Alerts
-- PostgreSQL migration for the gnp-api backend.
--
-- Assumptions:
--   * public.users(id) is the existing UUID primary key for regular readers.
--   * The application validates ownership and subscription entitlement; do not
--     expose these tables directly to clients.
--   * All timestamps are stored as timestamptz (UTC).
--
-- Safe to re-run for a fresh install. Run through the backend's normal migration
-- transaction/runner after confirming the deployed users table definition.
-- =============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- One subscription history row per reader and checkout/renewal period.
CREATE TABLE IF NOT EXISTS public.graphic_mail_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    status VARCHAR(24) NOT NULL DEFAULT 'pending_payment'
        CHECK (status IN ('pending_payment', 'active', 'paused', 'cancelled', 'expired')),
    currency CHAR(3) NOT NULL DEFAULT 'GHS' CHECK (currency = 'GHS'),
    monthly_amount NUMERIC(10,2) NOT NULL CHECK (monthly_amount >= 0),
    payment_reference VARCHAR(120),
    payment_provider VARCHAR(40),
    starts_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    activated_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (id, user_id)
);

-- Allow only one current checkout/active subscription per reader while retaining
-- cancelled/expired subscription history.
CREATE UNIQUE INDEX IF NOT EXISTS uq_graphic_mail_current_subscription_user
    ON public.graphic_mail_subscriptions (user_id)
    WHERE status IN ('pending_payment', 'active');
CREATE UNIQUE INDEX IF NOT EXISTS uq_graphic_mail_payment_reference
    ON public.graphic_mail_subscriptions (payment_reference)
    WHERE payment_reference IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_graphic_mail_subscriptions_user_status
    ON public.graphic_mail_subscriptions (user_id, status, created_at DESC);

-- The stable category keys match utils/contentCategories.ts in the frontend.
CREATE TABLE IF NOT EXISTS public.graphic_mail_subscription_categories (
    subscription_id UUID NOT NULL REFERENCES public.graphic_mail_subscriptions(id) ON DELETE CASCADE,
    category_key VARCHAR(40) NOT NULL CHECK (category_key IN (
        'vacancy', 'for_sale', 'auctions', 'tender', 'press_releases',
        'expression_of_interest', 'procurement_notice', 'invitation_for_tenders'
    )),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (subscription_id, category_key)
);
CREATE INDEX IF NOT EXISTS idx_graphic_mail_subscription_categories_key
    ON public.graphic_mail_subscription_categories (category_key, subscription_id);

-- A canonical notice/message. The same message can be delivered to many readers;
-- delivery/read/star state is stored separately below.
CREATE TABLE IF NOT EXISTS public.graphic_mail_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_type VARCHAR(24) NOT NULL DEFAULT 'premium_alert'
        CHECK (message_type IN ('premium_alert', 'system')),
    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'queued', 'sent', 'cancelled')),
    sender_name VARCHAR(160) NOT NULL DEFAULT 'Graphic NewsPlus',
    sender_email VARCHAR(254) NOT NULL DEFAULT 'alerts@graphicnewsplus.com',
    subject VARCHAR(500) NOT NULL,
    preview TEXT NOT NULL DEFAULT '',
    body_text TEXT NOT NULL DEFAULT '',
    body_html TEXT,
    source_name VARCHAR(250),
    source_system VARCHAR(80) NOT NULL DEFAULT 'graphic_newsplus',
    source_content_id VARCHAR(200),
    source_url TEXT,
    content_published_at TIMESTAMPTZ,
    scheduled_at TIMESTAMPTZ,
    sent_at TIMESTAMPTZ,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (source_url IS NULL OR source_url ~ '^https?://'),
    CHECK (status <> 'sent' OR sent_at IS NOT NULL)
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_graphic_mail_message_source_content
    ON public.graphic_mail_messages (source_system, source_content_id)
    WHERE source_content_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_graphic_mail_messages_status_schedule
    ON public.graphic_mail_messages (status, scheduled_at)
    WHERE status IN ('queued', 'draft');
CREATE INDEX IF NOT EXISTS idx_graphic_mail_messages_published
    ON public.graphic_mail_messages (content_published_at DESC NULLS LAST, created_at DESC);

-- A notice may match more than one premium category.
CREATE TABLE IF NOT EXISTS public.graphic_mail_message_categories (
    message_id UUID NOT NULL REFERENCES public.graphic_mail_messages(id) ON DELETE CASCADE,
    category_key VARCHAR(40) NOT NULL CHECK (category_key IN (
        'vacancy', 'for_sale', 'auctions', 'tender', 'press_releases',
        'expression_of_interest', 'procurement_notice', 'invitation_for_tenders'
    )),
    PRIMARY KEY (message_id, category_key)
);
CREATE INDEX IF NOT EXISTS idx_graphic_mail_message_categories_key
    ON public.graphic_mail_message_categories (category_key, message_id);

-- Per-reader mailbox state. A row is created when the message is delivered;
-- read_at/starred_at/archived_at/trashed_at are nullable state timestamps.
CREATE TABLE IF NOT EXISTS public.graphic_mail_deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    message_id UUID NOT NULL REFERENCES public.graphic_mail_messages(id) ON DELETE CASCADE,
    subscription_id UUID,
    delivered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    read_at TIMESTAMPTZ,
    starred_at TIMESTAMPTZ,
    archived_at TIMESTAMPTZ,
    trashed_at TIMESTAMPTZ,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, message_id),
    FOREIGN KEY (subscription_id, user_id)
        REFERENCES public.graphic_mail_subscriptions (id, user_id) ON DELETE CASCADE,
    CHECK (archived_at IS NULL OR trashed_at IS NULL)
);
CREATE INDEX IF NOT EXISTS idx_graphic_mail_inbox
    ON public.graphic_mail_deliveries (user_id, delivered_at DESC)
    WHERE archived_at IS NULL AND trashed_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_graphic_mail_unread
    ON public.graphic_mail_deliveries (user_id, delivered_at DESC)
    WHERE read_at IS NULL AND archived_at IS NULL AND trashed_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_graphic_mail_starred
    ON public.graphic_mail_deliveries (user_id, starred_at DESC)
    WHERE starred_at IS NOT NULL AND trashed_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_graphic_mail_archive
    ON public.graphic_mail_deliveries (user_id, archived_at DESC)
    WHERE archived_at IS NOT NULL AND trashed_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_graphic_mail_trash
    ON public.graphic_mail_deliveries (user_id, trashed_at DESC)
    WHERE trashed_at IS NOT NULL;

-- Optional audit trail for mailbox actions and delivery troubleshooting.
CREATE TABLE IF NOT EXISTS public.graphic_mail_delivery_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    delivery_id UUID NOT NULL REFERENCES public.graphic_mail_deliveries(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    event_type VARCHAR(24) NOT NULL
        CHECK (event_type IN ('delivered', 'read', 'unread', 'starred', 'unstarred', 'archived', 'restored', 'trashed', 'deleted')),
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS idx_graphic_mail_events_delivery_time
    ON public.graphic_mail_delivery_events (delivery_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_graphic_mail_events_user_time
    ON public.graphic_mail_delivery_events (user_id, occurred_at DESC);

COMMENT ON TABLE public.graphic_mail_subscriptions IS 'Reader subscriptions and billing lifecycle for premium Graphic Mail alerts.';
COMMENT ON TABLE public.graphic_mail_subscription_categories IS 'Premium alert categories selected by each Graphic Mail subscriber.';
COMMENT ON TABLE public.graphic_mail_messages IS 'Canonical Graphic Mail notices, including rendered email-like body and source metadata.';
COMMENT ON TABLE public.graphic_mail_message_categories IS 'Premium alert categories matched by each canonical notice.';
COMMENT ON TABLE public.graphic_mail_deliveries IS 'Per-reader inbox item and read/star/archive/trash state.';
COMMENT ON TABLE public.graphic_mail_delivery_events IS 'Auditable history of mail delivery and mailbox actions.';

COMMIT;
