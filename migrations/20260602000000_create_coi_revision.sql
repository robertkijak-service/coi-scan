-- COI revision reason tracking (insurance.coi_revision)
-- Apply in bigbrother migration runner alongside existing insurance schema migrations.

CREATE SCHEMA IF NOT EXISTS insurance;

DO $$ BEGIN
  CREATE TYPE insurance.coi_request_channel AS ENUM (
    'phone', 'email', 'portal', 'internal', 'unknown'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE insurance.coi_call_count_source AS ENUM (
    'manual', 'suggested', 'confirmed'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE insurance.coi_prior_copy_received AS ENUM (
    'yes', 'no', 'unknown', 'not_applicable'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE insurance.coi_correction_category AS ENUM (
    'cert_holder',
    'additional_insured',
    'limits',
    'dates',
    'description_of_operations',
    'coverage_line',
    'waiver_subrogation',
    'other'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS insurance.coi_revision (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id BIGINT NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  deal_id BIGINT REFERENCES public.deals_v2(id) ON DELETE SET NULL,
  service_ticket_id BIGINT REFERENCES insurance.service_ticket(id) ON DELETE SET NULL,
  coi_edit_log_id BIGINT,
  certificate_ref TEXT,
  request_channel insurance.coi_request_channel NOT NULL DEFAULT 'unknown',
  customer_contacted_us BOOLEAN NOT NULL DEFAULT false,
  customer_call_count INTEGER CHECK (customer_call_count IS NULL OR customer_call_count >= 0),
  call_count_source insurance.coi_call_count_source,
  prior_copy_received insurance.coi_prior_copy_received NOT NULL DEFAULT 'unknown',
  prior_copy_not_received_reason TEXT,
  was_ai_error BOOLEAN NOT NULL DEFAULT false,
  was_intake_error BOOLEAN NOT NULL DEFAULT false,
  was_policy_data_error BOOLEAN NOT NULL DEFAULT false,
  correction_categories insurance.coi_correction_category[] NOT NULL DEFAULT '{}',
  correction_summary TEXT NOT NULL,
  created_by_agent_id BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT coi_revision_correction_summary_nonempty CHECK (length(trim(correction_summary)) > 0),
  CONSTRAINT coi_revision_correction_categories_nonempty CHECK (cardinality(correction_categories) > 0)
);

CREATE INDEX IF NOT EXISTS idx_coi_revision_company_created
  ON insurance.coi_revision (company_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_coi_revision_service_ticket
  ON insurance.coi_revision (service_ticket_id)
  WHERE service_ticket_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_coi_revision_created_at
  ON insurance.coi_revision (created_at DESC);

COMMENT ON TABLE insurance.coi_revision IS
  'Structured context for why a COI was revised: contact channel, call volume, copy delivery, error attribution, correction requested.';
