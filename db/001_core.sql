-- KanBağı • pilot database schema • PostgreSQL 16+
-- Apply only after data processing impact assessment, hospital authorization and secure database provisioning.
BEGIN;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS users (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text UNIQUE, phone_e164 text UNIQUE,
 display_name text NOT NULL DEFAULT '', role text NOT NULL DEFAULT 'donor'
  CHECK(role IN ('owner','operations_director','team_lead','hospital_reviewer','donor','requester','observer')),
 status text NOT NULL DEFAULT 'invited' CHECK(status IN ('invited','active','suspended','deleted')),
 email_verified_at timestamptz, phone_verified_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), deleted_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_one_active_owner ON users(role) WHERE role='owner' AND deleted_at IS NULL;
CREATE TABLE IF NOT EXISTS user_consents (
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 purpose text NOT NULL CHECK(purpose IN ('health_data','contact_email','contact_sms','push','community')),
 legal_text_version text NOT NULL,granted_at timestamptz NOT NULL DEFAULT now(),
 revoked_at timestamptz,PRIMARY KEY(user_id,purpose,legal_text_version)
);
CREATE TABLE IF NOT EXISTS donor_profiles (
 user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 blood_group text CHECK (blood_group IN ('A+','A-','B+','B-','AB+','AB-','0+','0-')),
 city text, district text,
 opted_in boolean NOT NULL DEFAULT false,
 available boolean NOT NULL DEFAULT true,
 medically_deferred boolean NOT NULL DEFAULT false,
 eligibility_verified_by_center boolean NOT NULL DEFAULT false,
 next_eligible_at date,
 last_donation_at date,
 notification_push boolean NOT NULL DEFAULT false,
 notification_email boolean NOT NULL DEFAULT false,
 notification_sms boolean NOT NULL DEFAULT false,
 notified_at timestamptz,
 verified_donation_count integer NOT NULL DEFAULT 0 CHECK(verified_donation_count>=0),
 consent_version text,
 consent_at timestamptz,
 updated_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT no_auto_assumed_eligibility CHECK(next_eligible_at IS NULL OR eligibility_verified_by_center=true)
);
CREATE TABLE IF NOT EXISTS organizations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),name text NOT NULL,
 kind text NOT NULL CHECK(kind IN ('hospital','university','company','municipality','volunteer')),
 city text NOT NULL, is_verified boolean NOT NULL DEFAULT false,
 verified_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS organization_members (
 org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 role text NOT NULL DEFAULT 'member' CHECK(role IN ('member','coordinator','reviewer')),
 approved_at timestamptz,PRIMARY KEY(org_id,user_id)
);
CREATE TABLE IF NOT EXISTS needs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 created_by uuid NOT NULL REFERENCES users(id),
 hospital_id uuid REFERENCES organizations(id),
 city text NOT NULL, hospital_name text NOT NULL,
 blood_group text NOT NULL CHECK(blood_group IN ('A+','A-','B+','B-','AB+','AB-','0+','0-')),
 component text NOT NULL CHECK(component IN ('Tam kan','Trombosit','Plazma')),
 urgency text NOT NULL CHECK(urgency IN ('Acil','Planlı')),
 units integer NOT NULL CHECK(units BETWEEN 1 AND 30),
 needed_by timestamptz NOT NULL,
 state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','verified','matched','closed','rejected','expired')),
 verified_by uuid REFERENCES users(id), verified_at timestamptz,
 submitted_at timestamptz NOT NULL DEFAULT now(), closed_at timestamptz,
 review_note text,
 CONSTRAINT verification_requires_reviewer CHECK(state NOT IN ('verified','matched') OR (verified_by IS NOT NULL AND verified_at IS NOT NULL))
);
-- Never expose this table to public GET endpoints. Minimize captured patient identity.
CREATE TABLE IF NOT EXISTS need_private_contacts (
 need_id uuid PRIMARY KEY REFERENCES needs(id) ON DELETE CASCADE,
 contact_name_encrypted bytea, contact_phone_encrypted bytea,
 patient_alias_encrypted bytea, encryption_key_version integer NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS need_responses (
 need_id uuid NOT NULL REFERENCES needs(id) ON DELETE CASCADE,
 donor_id uuid NOT NULL REFERENCES users(id),
 status text NOT NULL CHECK(status IN ('interested','declined','confirmed','withdrawn')),
 responded_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(need_id,donor_id)
);
CREATE TABLE IF NOT EXISTS donor_commitments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 preferred_component text NOT NULL CHECK(preferred_component IN ('Tam kan','Trombosit','Plazma')),
 preferred_month smallint CHECK(preferred_month BETWEEN 1 AND 12),
 is_active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT unique_donor_commitment UNIQUE(user_id,preferred_component)
);
CREATE TABLE IF NOT EXISTS recurring_plans (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),created_by uuid NOT NULL REFERENCES users(id),
 hospital_id uuid REFERENCES organizations(id),label text NOT NULL,city text NOT NULL,
 group_code text NOT NULL CHECK(group_code IN ('A+','A-','B+','B-','AB+','AB-','0+','0-')),
 component text NOT NULL CHECK(component IN ('Tam kan','Trombosit','Plazma')),
 next_needed_at timestamptz NOT NULL,cycle_days integer NOT NULL CHECK(cycle_days BETWEEN 7 AND 365),
 is_active boolean NOT NULL DEFAULT true, confirmed_by_hospital boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS donations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),donor_id uuid NOT NULL REFERENCES users(id),
 component text NOT NULL CHECK(component IN ('Tam kan','Trombosit','Plazma')),
 donated_on date NOT NULL,
 state text NOT NULL DEFAULT 'reported' CHECK(state IN ('reported','center_verified','rejected')),
 verified_by uuid REFERENCES users(id), verified_at timestamptz,
 UNIQUE(donor_id,component,donated_on)
);
CREATE TABLE IF NOT EXISTS badge_awards (
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 badge_code text NOT NULL,awarded_at timestamptz NOT NULL DEFAULT now(),
 verified_donation_id uuid REFERENCES donations(id), PRIMARY KEY(user_id,badge_code)
);
CREATE TABLE IF NOT EXISTS push_subscriptions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 endpoint_ciphertext bytea NOT NULL,keys_ciphertext bytea NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),revoked_at timestamptz
);
CREATE TABLE IF NOT EXISTS account_permissions (
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 permission text NOT NULL,allow boolean NOT NULL DEFAULT false,
 scope text NOT NULL DEFAULT 'assigned' CHECK(scope IN ('assigned','organization','all')),
 changed_by uuid REFERENCES users(id),changed_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,permission)
);
CREATE TABLE IF NOT EXISTS notification_outbox (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),need_id uuid REFERENCES needs(id) ON DELETE CASCADE,
 recipient_id uuid NOT NULL REFERENCES users(id),channel text NOT NULL CHECK(channel IN ('push','sms','email')),
 state text NOT NULL DEFAULT 'queued' CHECK(state IN ('queued','sent','delivered','failed','suppressed')),
 suppression_reason text, provider_message_id text,
 created_at timestamptz NOT NULL DEFAULT now(), sent_at timestamptz,
 UNIQUE(need_id,recipient_id,channel)
);
CREATE TABLE IF NOT EXISTS audit_events (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 actor_id uuid REFERENCES users(id),action text NOT NULL,entity_type text NOT NULL,entity_id uuid,
 metadata jsonb NOT NULL DEFAULT '{}'::jsonb,occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS access_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid REFERENCES users(id),
 kind text NOT NULL CHECK(kind IN ('access','correction','deletion','objection')),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','in_review','completed','rejected')),
 created_at timestamptz NOT NULL DEFAULT now(),completed_at timestamptz
);
CREATE TABLE IF NOT EXISTS login_rate_limits (
 identity_hash text PRIMARY KEY,window_started_at timestamptz NOT NULL DEFAULT now(),failed_count integer NOT NULL DEFAULT 0,
 blocked_until timestamptz
);
CREATE INDEX IF NOT EXISTS ix_needs_public ON needs(city,blood_group,state,needed_by);
CREATE INDEX IF NOT EXISTS ix_needs_hospital ON needs(hospital_id,state,submitted_at DESC);
CREATE INDEX IF NOT EXISTS ix_donors_geo ON donor_profiles(city,blood_group) WHERE opted_in AND available AND NOT medically_deferred;
CREATE INDEX IF NOT EXISTS ix_notifications_queue ON notification_outbox(state,created_at) WHERE state='queued';
CREATE INDEX IF NOT EXISTS ix_audit_recent ON audit_events(occurred_at DESC);
CREATE INDEX IF NOT EXISTS ix_recurring_due ON recurring_plans(next_needed_at) WHERE is_active;
CREATE INDEX IF NOT EXISTS ix_donor_commitments ON donor_commitments(user_id) WHERE is_active;
CREATE INDEX IF NOT EXISTS ix_push_subscriptions ON push_subscriptions(user_id) WHERE revoked_at IS NULL;
COMMIT;