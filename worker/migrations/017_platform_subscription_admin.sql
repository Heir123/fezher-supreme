BEGIN;

-- ============================================================
-- 017: PLATFORM-ONLY SUBSCRIPTION ADMINISTRATION
-- Local draft. Do not execute against production without review.
-- ============================================================

CREATE OR REPLACE FUNCTION public.create_subscription_plan(
    p_actor uuid,
    p_actor_assignment_id uuid,
    p_plan_key varchar,
    p_plan_name varchar,
    p_description text,
    p_reason text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
    v_actor_assignment_id uuid;
    v_plan_id uuid;
BEGIN
    IF p_actor IS NULL OR p_actor_assignment_id IS NULL
       OR p_plan_key IS NULL OR p_plan_name IS NULL
       OR length(btrim(p_plan_key)) NOT BETWEEN 1 AND 80
       OR btrim(p_plan_key) !~ '^[a-z][a-z0-9_-]*$'
       OR length(btrim(p_plan_name)) NOT BETWEEN 1 AND 150
       OR p_reason IS NULL
       OR length(btrim(p_reason)) NOT BETWEEN 1 AND 1000
    THEN
        RAISE EXCEPTION 'Valid actor, plan details and reason are required'
            USING ERRCODE = '22023';
    END IF;

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            'fezher:platform-superadmin-authority', 0
        )
    );

    SELECT a.id
      INTO v_actor_assignment_id
      FROM public.platform_superadmin_assignments a
      JOIN public.users u ON u.id = a.user_id
     WHERE a.user_id = p_actor
       AND a.id = p_actor_assignment_id
       AND a.ended_at IS NULL
       AND u.status = 'active'
     FOR UPDATE OF a, u;

    IF v_actor_assignment_id IS NULL THEN
        RAISE EXCEPTION 'Active platform superadmin authority required'
            USING ERRCODE = '42501';
    END IF;

    INSERT INTO public.subscription_plans (
        plan_key, plan_name, description, created_by
    )
    VALUES (
        btrim(p_plan_key), btrim(p_plan_name), p_description, p_actor
    )
    RETURNING id INTO v_plan_id;

    INSERT INTO public.subscription_audit_logs (
        actor_user_id, actor_platform_assignment_id,
        action, plan_id, before_state, after_state, reason
    )
    VALUES (
        p_actor, v_actor_assignment_id,
        'subscription_plan.created', v_plan_id, NULL,
        pg_catalog.jsonb_build_object(
            'plan_key', btrim(p_plan_key),
            'plan_name', btrim(p_plan_name),
            'description', p_description,
            'is_active', true
        ),
        btrim(p_reason)
    );

    RETURN v_plan_id;
END;
$function$;


CREATE OR REPLACE FUNCTION public.set_subscription_plan_modules(
    p_actor uuid,
    p_actor_assignment_id uuid,
    p_plan_id uuid,
    p_module_ids uuid[],
    p_reason text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
    v_actor_assignment_id uuid;
    v_plan public.subscription_plans%ROWTYPE;
    v_before jsonb;
    v_after jsonb;
    v_module_count integer;
BEGIN
    IF p_actor IS NULL OR p_actor_assignment_id IS NULL
       OR p_plan_id IS NULL OR p_module_ids IS NULL
       OR p_reason IS NULL
       OR length(btrim(p_reason)) NOT BETWEEN 1 AND 1000
    THEN
        RAISE EXCEPTION 'Plan, module list and reason are required'
            USING ERRCODE = '22023';
    END IF;

    IF EXISTS (
        SELECT 1
          FROM pg_catalog.unnest(p_module_ids) AS x(module_id)
         WHERE x.module_id IS NULL
    ) OR (
        SELECT count(*) <> count(DISTINCT x.module_id)
          FROM pg_catalog.unnest(p_module_ids) AS x(module_id)
    ) THEN
        RAISE EXCEPTION 'Module IDs must be non-null and unique'
            USING ERRCODE = '22023';
    END IF;

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            'fezher:platform-superadmin-authority', 0
        )
    );

    SELECT a.id
      INTO v_actor_assignment_id
      FROM public.platform_superadmin_assignments a
      JOIN public.users u ON u.id = a.user_id
     WHERE a.user_id = p_actor
       AND a.id = p_actor_assignment_id
       AND a.ended_at IS NULL
       AND u.status = 'active'
     FOR UPDATE OF a, u;

    IF v_actor_assignment_id IS NULL THEN
        RAISE EXCEPTION 'Active platform superadmin authority required'
            USING ERRCODE = '42501';
    END IF;

    SELECT *
      INTO v_plan
      FROM public.subscription_plans
     WHERE id = p_plan_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Subscription plan not found'
            USING ERRCODE = '22023';
    END IF;

    IF EXISTS (
        SELECT 1
          FROM pg_catalog.unnest(p_module_ids) AS x(module_id)
          LEFT JOIN public.permission_modules pm
            ON pm.id = x.module_id
         WHERE pm.id IS NULL OR pm.is_active IS NOT TRUE
    ) THEN
        RAISE EXCEPTION 'One or more modules do not exist or are inactive'
            USING ERRCODE = '22023';
    END IF;

    SELECT COALESCE(
        pg_catalog.jsonb_agg(pm.module_key ORDER BY pm.module_key),
        '[]'::jsonb
    )
      INTO v_before
      FROM public.subscription_plan_modules spm
      JOIN public.permission_modules pm ON pm.id = spm.module_id
     WHERE spm.plan_id = p_plan_id;

    DELETE FROM public.subscription_plan_modules
     WHERE plan_id = p_plan_id;

    INSERT INTO public.subscription_plan_modules (
        plan_id, module_id, created_by
    )
    SELECT p_plan_id, x.module_id, p_actor
      FROM pg_catalog.unnest(p_module_ids) AS x(module_id);

    GET DIAGNOSTICS v_module_count = ROW_COUNT;

    SELECT COALESCE(
        pg_catalog.jsonb_agg(pm.module_key ORDER BY pm.module_key),
        '[]'::jsonb
    )
      INTO v_after
      FROM public.subscription_plan_modules spm
      JOIN public.permission_modules pm ON pm.id = spm.module_id
     WHERE spm.plan_id = p_plan_id;

    INSERT INTO public.subscription_audit_logs (
        actor_user_id, actor_platform_assignment_id,
        action, plan_id, before_state, after_state, reason
    )
    VALUES (
        p_actor, v_actor_assignment_id,
        'subscription_plan.modules_changed', p_plan_id,
        pg_catalog.jsonb_build_object('module_keys', v_before),
        pg_catalog.jsonb_build_object('module_keys', v_after),
        btrim(p_reason)
    );

    RETURN pg_catalog.jsonb_build_object(
        'plan_id', p_plan_id,
        'module_count', v_module_count,
        'module_keys', v_after
    );
END;
$function$;


CREATE OR REPLACE FUNCTION public.set_subscription_plan_active(
    p_actor uuid,
    p_actor_assignment_id uuid,
    p_plan_id uuid,
    p_is_active boolean,
    p_reason text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
    v_actor_assignment_id uuid;
    v_plan public.subscription_plans%ROWTYPE;
BEGIN
    IF p_actor IS NULL OR p_actor_assignment_id IS NULL
       OR p_plan_id IS NULL OR p_is_active IS NULL
       OR p_reason IS NULL
       OR length(btrim(p_reason)) NOT BETWEEN 1 AND 1000
    THEN
        RAISE EXCEPTION 'Plan status and reason are required'
            USING ERRCODE = '22023';
    END IF;

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            'fezher:platform-superadmin-authority', 0
        )
    );

    SELECT a.id
      INTO v_actor_assignment_id
      FROM public.platform_superadmin_assignments a
      JOIN public.users u ON u.id = a.user_id
     WHERE a.user_id = p_actor
       AND a.id = p_actor_assignment_id
       AND a.ended_at IS NULL
       AND u.status = 'active'
     FOR UPDATE OF a, u;

    IF v_actor_assignment_id IS NULL THEN
        RAISE EXCEPTION 'Active platform superadmin authority required'
            USING ERRCODE = '42501';
    END IF;

    SELECT *
      INTO v_plan
      FROM public.subscription_plans
     WHERE id = p_plan_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Subscription plan not found'
            USING ERRCODE = '22023';
    END IF;

    IF v_plan.is_active IS DISTINCT FROM p_is_active THEN
        UPDATE public.subscription_plans
           SET is_active = p_is_active,
               updated_at = CURRENT_TIMESTAMP
         WHERE id = p_plan_id;

        INSERT INTO public.subscription_audit_logs (
            actor_user_id, actor_platform_assignment_id,
            action, plan_id, before_state, after_state, reason
        )
        VALUES (
            p_actor, v_actor_assignment_id,
            'subscription_plan.status_changed', p_plan_id,
            pg_catalog.jsonb_build_object('is_active', v_plan.is_active),
            pg_catalog.jsonb_build_object('is_active', p_is_active),
            btrim(p_reason)
        );
    END IF;

    RETURN p_is_active;
END;
$function$;


CREATE OR REPLACE FUNCTION public.assign_organization_subscription(
    p_actor uuid,
    p_actor_assignment_id uuid,
    p_organization_id uuid,
    p_plan_id uuid,
    p_starts_at timestamptz,
    p_ends_at timestamptz,
    p_reason text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
    v_actor_assignment_id uuid;
    v_organization_id uuid;
    v_plan public.subscription_plans%ROWTYPE;
    v_existing public.organization_subscriptions%ROWTYPE;
    v_subscription_id uuid;
BEGIN
    IF p_actor IS NULL OR p_actor_assignment_id IS NULL
       OR p_organization_id IS NULL OR p_plan_id IS NULL
       OR p_starts_at IS NULL OR p_reason IS NULL
       OR length(btrim(p_reason)) NOT BETWEEN 1 AND 1000
       OR (p_ends_at IS NOT NULL AND (
           p_ends_at <= p_starts_at
           OR p_ends_at <= CURRENT_TIMESTAMP
       ))
    THEN
        RAISE EXCEPTION 'Valid subscription details and reason are required'
            USING ERRCODE = '22023';
    END IF;

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            'fezher:platform-superadmin-authority', 0
        )
    );

    SELECT a.id
      INTO v_actor_assignment_id
      FROM public.platform_superadmin_assignments a
      JOIN public.users u ON u.id = a.user_id
     WHERE a.user_id = p_actor
       AND a.id = p_actor_assignment_id
       AND a.ended_at IS NULL
       AND u.status = 'active'
     FOR UPDATE OF a, u;

    IF v_actor_assignment_id IS NULL THEN
        RAISE EXCEPTION 'Active platform superadmin authority required'
            USING ERRCODE = '42501';
    END IF;

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            'fezher:organization-admin:' || p_organization_id::text, 0
        )
    );

    SELECT o.id
      INTO v_organization_id
      FROM public.organizations o
     WHERE o.id = p_organization_id
       AND o.status = 'active'
     FOR UPDATE;

    IF v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Organization not found or inactive'
            USING ERRCODE = '22023';
    END IF;

    SELECT *
      INTO v_plan
      FROM public.subscription_plans
     WHERE id = p_plan_id
       AND is_active = true
     FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Subscription plan not found or inactive'
            USING ERRCODE = '22023';
    END IF;

    IF NOT EXISTS (
        SELECT 1
          FROM public.subscription_plan_modules spm
          JOIN public.permission_modules pm
            ON pm.id = spm.module_id
         WHERE spm.plan_id = p_plan_id
           AND pm.is_active IS TRUE
    ) THEN
        RAISE EXCEPTION 'A subscription plan must include at least one active module before assignment'
            USING ERRCODE = '22023';
    END IF;

    SELECT *
      INTO v_existing
      FROM public.organization_subscriptions
     WHERE organization_id = p_organization_id
       AND status IN ('active', 'suspended')
     FOR UPDATE;

    IF FOUND THEN
        IF v_existing.ends_at IS NOT NULL
           AND v_existing.ends_at <= CURRENT_TIMESTAMP
        THEN
            UPDATE public.organization_subscriptions
               SET status = 'expired'
             WHERE id = v_existing.id;

            INSERT INTO public.subscription_audit_logs (
                organization_id, actor_user_id,
                actor_platform_assignment_id, action,
                plan_id, subscription_id, before_state,
                after_state, reason
            )
            VALUES (
                p_organization_id, p_actor, v_actor_assignment_id,
                'organization_subscription.expired',
                v_existing.plan_id, v_existing.id,
                pg_catalog.jsonb_build_object('status', v_existing.status),
                pg_catalog.jsonb_build_object('status', 'expired'),
                'Automatically expired during replacement: ' || btrim(p_reason)
            );
        ELSE
            RAISE EXCEPTION
                'Organization already has an active or suspended subscription'
                USING ERRCODE = '23505';
        END IF;
    END IF;

    INSERT INTO public.organization_subscriptions (
        organization_id, plan_id, status, starts_at,
        ends_at, created_by, reason
    )
    VALUES (
        p_organization_id, p_plan_id, 'active', p_starts_at,
        p_ends_at, p_actor, btrim(p_reason)
    )
    RETURNING id INTO v_subscription_id;

    INSERT INTO public.subscription_audit_logs (
        organization_id, actor_user_id,
        actor_platform_assignment_id, action,
        plan_id, subscription_id, before_state,
        after_state, reason
    )
    VALUES (
        p_organization_id, p_actor, v_actor_assignment_id,
        'organization_subscription.assigned',
        p_plan_id, v_subscription_id, NULL,
        pg_catalog.jsonb_build_object(
            'status', 'active',
            'starts_at', p_starts_at,
            'ends_at', p_ends_at
        ),
        btrim(p_reason)
    );

    RETURN v_subscription_id;
END;
$function$;


CREATE OR REPLACE FUNCTION public.set_organization_subscription_status(
    p_actor uuid,
    p_actor_assignment_id uuid,
    p_subscription_id uuid,
    p_status varchar,
    p_reason text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
    v_actor_assignment_id uuid;
    v_organization_id uuid;
    v_subscription public.organization_subscriptions%ROWTYPE;
    v_plan_active boolean;
BEGIN
    IF p_actor IS NULL OR p_actor_assignment_id IS NULL
       OR p_subscription_id IS NULL
       OR p_status IS NULL
       OR p_status NOT IN ('active', 'suspended', 'cancelled', 'expired')
       OR p_reason IS NULL
       OR length(btrim(p_reason)) NOT BETWEEN 1 AND 1000
    THEN
        RAISE EXCEPTION 'Valid subscription status and reason are required'
            USING ERRCODE = '22023';
    END IF;

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            'fezher:platform-superadmin-authority', 0
        )
    );

    SELECT a.id
      INTO v_actor_assignment_id
      FROM public.platform_superadmin_assignments a
      JOIN public.users u ON u.id = a.user_id
     WHERE a.user_id = p_actor
       AND a.id = p_actor_assignment_id
       AND a.ended_at IS NULL
       AND u.status = 'active'
     FOR UPDATE OF a, u;

    IF v_actor_assignment_id IS NULL THEN
        RAISE EXCEPTION 'Active platform superadmin authority required'
            USING ERRCODE = '42501';
    END IF;

    SELECT organization_id
      INTO v_organization_id
      FROM public.organization_subscriptions
     WHERE id = p_subscription_id;

    IF v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Subscription not found'
            USING ERRCODE = '22023';
    END IF;

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            'fezher:organization-admin:' || v_organization_id::text, 0
        )
    );

    SELECT *
      INTO v_subscription
      FROM public.organization_subscriptions
     WHERE id = p_subscription_id
       AND organization_id = v_organization_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Subscription not found'
            USING ERRCODE = '22023';
    END IF;

    -- Cancelled and expired subscriptions are terminal.
    IF v_subscription.status IN ('cancelled', 'expired')
       AND v_subscription.status IS DISTINCT FROM p_status
    THEN
        RAISE EXCEPTION 'Cancelled or expired subscriptions cannot be reactivated or changed'
            USING ERRCODE = '22023';
    END IF;

    IF p_status = 'active' THEN
        SELECT is_active
          INTO v_plan_active
          FROM public.subscription_plans
         WHERE id = v_subscription.plan_id
         FOR SHARE;

        IF v_plan_active IS DISTINCT FROM true THEN
            RAISE EXCEPTION 'An inactive plan cannot be reactivated'
                USING ERRCODE = '22023';
        END IF;

        IF v_subscription.starts_at > CURRENT_TIMESTAMP THEN
            RAISE EXCEPTION 'A subscription cannot be activated before its start date'
                USING ERRCODE = '22023';
        END IF;

        IF v_subscription.ends_at IS NOT NULL
           AND v_subscription.ends_at <= CURRENT_TIMESTAMP
        THEN
            RAISE EXCEPTION 'An expired subscription cannot be reactivated'
                USING ERRCODE = '22023';
        END IF;

        IF v_subscription.status NOT IN ('active', 'suspended') AND EXISTS (
            SELECT 1
              FROM public.organization_subscriptions other
             WHERE other.organization_id = v_organization_id
               AND other.id <> p_subscription_id
               AND other.status IN ('active', 'suspended')
        ) THEN
            RAISE EXCEPTION
                'Another active or suspended subscription already exists'
                USING ERRCODE = '23505';
        END IF;
    END IF;

    IF v_subscription.status IS DISTINCT FROM p_status THEN
        UPDATE public.organization_subscriptions
           SET status = p_status
         WHERE id = p_subscription_id;

        INSERT INTO public.subscription_audit_logs (
            organization_id, actor_user_id,
            actor_platform_assignment_id, action,
            plan_id, subscription_id, before_state,
            after_state, reason
        )
        VALUES (
            v_organization_id, p_actor, v_actor_assignment_id,
            'organization_subscription.status_changed',
            v_subscription.plan_id, p_subscription_id,
            pg_catalog.jsonb_build_object(
                'status', v_subscription.status
            ),
            pg_catalog.jsonb_build_object('status', p_status),
            btrim(p_reason)
        );
    END IF;

    RETURN true;
END;
$function$;


CREATE OR REPLACE FUNCTION public.update_subscription_plan(
    p_actor uuid,
    p_actor_assignment_id uuid,
    p_plan_id uuid,
    p_plan_name varchar,
    p_description text,
    p_reason text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
    v_actor_assignment_id uuid;
    v_plan public.subscription_plans%ROWTYPE;
BEGIN
    IF p_actor IS NULL OR p_actor_assignment_id IS NULL
       OR p_plan_id IS NULL OR p_plan_name IS NULL
       OR length(btrim(p_plan_name)) NOT BETWEEN 1 AND 150
       OR p_reason IS NULL
       OR length(btrim(p_reason)) NOT BETWEEN 1 AND 1000
    THEN
        RAISE EXCEPTION 'Valid plan name and reason are required'
            USING ERRCODE = '22023';
    END IF;

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            'fezher:platform-superadmin-authority', 0
        )
    );

    SELECT a.id
      INTO v_actor_assignment_id
      FROM public.platform_superadmin_assignments a
      JOIN public.users u ON u.id = a.user_id
     WHERE a.user_id = p_actor
       AND a.id = p_actor_assignment_id
       AND a.ended_at IS NULL
       AND u.status = 'active'
     FOR UPDATE OF a, u;

    IF v_actor_assignment_id IS NULL THEN
        RAISE EXCEPTION 'Active platform superadmin authority required'
            USING ERRCODE = '42501';
    END IF;

    SELECT *
      INTO v_plan
      FROM public.subscription_plans
     WHERE id = p_plan_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Subscription plan not found'
            USING ERRCODE = '22023';
    END IF;

    IF v_plan.plan_name IS DISTINCT FROM btrim(p_plan_name)
       OR v_plan.description IS DISTINCT FROM p_description
    THEN
        UPDATE public.subscription_plans
           SET plan_name = btrim(p_plan_name),
               description = p_description,
               updated_at = CURRENT_TIMESTAMP
         WHERE id = p_plan_id;

        INSERT INTO public.subscription_audit_logs (
            actor_user_id, actor_platform_assignment_id,
            action, plan_id, before_state, after_state, reason
        )
        VALUES (
            p_actor, v_actor_assignment_id,
            'subscription_plan.updated', p_plan_id,
            pg_catalog.jsonb_build_object(
                'plan_name', v_plan.plan_name,
                'description', v_plan.description
            ),
            pg_catalog.jsonb_build_object(
                'plan_name', btrim(p_plan_name),
                'description', p_description
            ),
            btrim(p_reason)
        );
    END IF;

    RETURN true;
END;
$function$;


ALTER FUNCTION public.update_subscription_plan(
    uuid, uuid, uuid, varchar, text, text
) OWNER TO neondb_owner;

REVOKE ALL ON FUNCTION public.update_subscription_plan(
    uuid, uuid, uuid, varchar, text, text
) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.update_subscription_plan(
    uuid, uuid, uuid, varchar, text, text
) TO fezher_app;

ALTER FUNCTION public.create_subscription_plan(
    uuid, uuid, varchar, varchar, text, text
) OWNER TO neondb_owner;

ALTER FUNCTION public.set_subscription_plan_modules(
    uuid, uuid, uuid, uuid[], text
) OWNER TO neondb_owner;

ALTER FUNCTION public.set_subscription_plan_active(
    uuid, uuid, uuid, boolean, text
) OWNER TO neondb_owner;

ALTER FUNCTION public.assign_organization_subscription(
    uuid, uuid, uuid, uuid, timestamptz, timestamptz, text
) OWNER TO neondb_owner;

ALTER FUNCTION public.set_organization_subscription_status(
    uuid, uuid, uuid, varchar, text
) OWNER TO neondb_owner;


REVOKE ALL ON FUNCTION public.create_subscription_plan(
    uuid, uuid, varchar, varchar, text, text
) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.set_subscription_plan_modules(
    uuid, uuid, uuid, uuid[], text
) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.set_subscription_plan_active(
    uuid, uuid, uuid, boolean, text
) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.assign_organization_subscription(
    uuid, uuid, uuid, uuid, timestamptz, timestamptz, text
) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.set_organization_subscription_status(
    uuid, uuid, uuid, varchar, text
) FROM PUBLIC;


GRANT EXECUTE ON FUNCTION public.create_subscription_plan(
    uuid, uuid, varchar, varchar, text, text
) TO fezher_app;
GRANT EXECUTE ON FUNCTION public.set_subscription_plan_modules(
    uuid, uuid, uuid, uuid[], text
) TO fezher_app;
GRANT EXECUTE ON FUNCTION public.set_subscription_plan_active(
    uuid, uuid, uuid, boolean, text
) TO fezher_app;
GRANT EXECUTE ON FUNCTION public.assign_organization_subscription(
    uuid, uuid, uuid, uuid, timestamptz, timestamptz, text
) TO fezher_app;
GRANT EXECUTE ON FUNCTION public.set_organization_subscription_status(
    uuid, uuid, uuid, varchar, text
) TO fezher_app;

COMMIT;
