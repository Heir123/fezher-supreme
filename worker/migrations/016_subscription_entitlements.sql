BEGIN;

-- ============================================================
-- 016: PLATFORM-CONTROLLED SUBSCRIPTION ENTITLEMENTS
-- Schema foundation only. No production data is modified.
-- ============================================================

CREATE TABLE public.subscription_plans (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_key varchar(80) NOT NULL UNIQUE,
    plan_name varchar(150) NOT NULL,
    description text,
    is_active boolean NOT NULL DEFAULT true,
    created_by uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT subscription_plans_key_format
        CHECK (plan_key ~ '^[a-z][a-z0-9_-]*$'),
    CONSTRAINT subscription_plans_name_nonempty
        CHECK (length(trim(plan_name)) BETWEEN 1 AND 150)
);

CREATE TABLE public.subscription_plan_modules (
    plan_id uuid NOT NULL
        REFERENCES public.subscription_plans(id) ON DELETE RESTRICT,
    module_id uuid NOT NULL
        REFERENCES public.permission_modules(id) ON DELETE RESTRICT,
    created_by uuid NOT NULL
        REFERENCES public.users(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (plan_id, module_id)
);

CREATE TABLE public.organization_subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL
        REFERENCES public.organizations(id) ON DELETE RESTRICT,
    plan_id uuid NOT NULL
        REFERENCES public.subscription_plans(id) ON DELETE RESTRICT,
    status varchar(20) NOT NULL DEFAULT 'active',
    starts_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ends_at timestamptz,
    created_by uuid NOT NULL
        REFERENCES public.users(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reason text NOT NULL,
    CONSTRAINT organization_subscriptions_status_check
        CHECK (status IN ('active', 'suspended', 'cancelled', 'expired')),
    CONSTRAINT organization_subscriptions_dates_check
        CHECK (ends_at IS NULL OR ends_at > starts_at),
    CONSTRAINT organization_subscriptions_reason_check
        CHECK (length(trim(reason)) BETWEEN 1 AND 1000)
);

-- Only one current subscription assignment per organisation.
-- Historical cancelled and expired subscriptions remain available.
CREATE UNIQUE INDEX organization_subscriptions_one_current_idx
    ON public.organization_subscriptions (organization_id)
    WHERE status IN ('active', 'suspended');

CREATE INDEX organization_subscriptions_entitlement_lookup_idx
    ON public.organization_subscriptions
       (organization_id, status, starts_at, ends_at);

CREATE TABLE public.subscription_audit_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid
        REFERENCES public.organizations(id) ON DELETE RESTRICT,
    actor_user_id uuid NOT NULL
        REFERENCES public.users(id) ON DELETE RESTRICT,
    actor_platform_assignment_id uuid NOT NULL
        REFERENCES public.platform_superadmin_assignments(id) ON DELETE RESTRICT,
    action varchar(100) NOT NULL,
    plan_id uuid
        REFERENCES public.subscription_plans(id) ON DELETE RESTRICT,
    subscription_id uuid
        REFERENCES public.organization_subscriptions(id) ON DELETE RESTRICT,
    before_state jsonb,
    after_state jsonb,
    reason text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT subscription_audit_target_check
        CHECK (plan_id IS NOT NULL OR subscription_id IS NOT NULL),
    CONSTRAINT subscription_audit_reason_check
        CHECK (length(trim(reason)) BETWEEN 1 AND 1000)
);

CREATE INDEX subscription_audit_organization_history_idx
    ON public.subscription_audit_logs
       (organization_id, created_at DESC);

CREATE INDEX subscription_audit_plan_history_idx
    ON public.subscription_audit_logs
       (plan_id, created_at DESC);

COMMENT ON TABLE public.subscription_plans IS
    'ERP subscription plans created and controlled exclusively by platform administrators.';

COMMENT ON TABLE public.subscription_plan_modules IS
    'Modules included in each platform-controlled subscription plan.';

COMMENT ON TABLE public.organization_subscriptions IS
    'Organisation subscription assignments and lifecycle history.';

COMMENT ON TABLE public.subscription_audit_logs IS
    'Audit history for platform-controlled subscription and plan changes.';

-- The application can read entitlement data but cannot directly mutate it.
REVOKE ALL ON public.subscription_plans FROM PUBLIC;
REVOKE ALL ON public.subscription_plan_modules FROM PUBLIC;
REVOKE ALL ON public.organization_subscriptions FROM PUBLIC;
REVOKE ALL ON public.subscription_audit_logs FROM PUBLIC;

GRANT SELECT ON public.subscription_plans TO fezher_app;
GRANT SELECT ON public.subscription_plan_modules TO fezher_app;
GRANT SELECT ON public.organization_subscriptions TO fezher_app;
GRANT SELECT ON public.subscription_audit_logs TO fezher_app;

COMMIT;