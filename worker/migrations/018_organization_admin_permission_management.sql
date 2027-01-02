BEGIN;

-- ============================================================
-- 018: ORGANISATION-ADMIN EMPLOYEE PERMISSION MANAGEMENT
--
-- Separate organisation-scoped grant and revoke operations.
-- Existing platform grant/revoke and approval functions remain
-- unchanged.
-- ============================================================


-- ------------------------------------------------------------
-- 1. GRANT AN ENTITLED EMPLOYEE PERMISSION
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION
public.grant_organization_user_permission_by_org_admin(
    p_actor uuid,
    p_organization_id uuid,
    p_user_id uuid,
    p_permission_key varchar(150),
    p_reason text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
    v_assignment_id uuid;
    v_organization_id uuid;
    v_target_user_id uuid;
    v_permission_id uuid;
    v_module_id uuid;
    v_subscription_id uuid;
    v_grant_id uuid;
BEGIN
    IF p_actor IS NULL
       OR p_organization_id IS NULL
       OR p_user_id IS NULL
       OR p_permission_key IS NULL
    THEN
        RAISE EXCEPTION 'Required grant parameters are missing'
            USING ERRCODE = '22023';
    END IF;

    IF p_reason IS NULL
       OR pg_catalog.length(pg_catalog.btrim(p_reason))
            NOT BETWEEN 1 AND 1000
    THEN
        RAISE EXCEPTION
            'A grant reason between 1 and 1000 characters is required'
            USING ERRCODE = '22023';
    END IF;

    -- Preserve the established global-to-organisation lock order.
    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            'fezher:platform-superadmin-authority', 0
        )
    );

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            'fezher:organization-admin:' ||
            p_organization_id::text, 0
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

    -- Derive the exact authorising appointment from the database.
    SELECT a.id
      INTO v_assignment_id
      FROM public.organization_admin_assignments a
      JOIN public.users u
        ON u.id = a.user_id
       AND u.organization_id = a.organization_id
     WHERE a.organization_id = p_organization_id
       AND a.user_id = p_actor
       AND a.ended_at IS NULL
       AND u.status = 'active'
     FOR UPDATE OF a, u;

    IF v_assignment_id IS NULL THEN
        RAISE EXCEPTION
            'Active organisation administrator appointment required'
            USING ERRCODE = '42501';
    END IF;

    SELECT u.id
      INTO v_target_user_id
      FROM public.users u
     WHERE u.id = p_user_id
       AND u.organization_id = p_organization_id
       AND u.status = 'active'
     FOR UPDATE;

    IF v_target_user_id IS NULL THEN
        RAISE EXCEPTION
            'Active target user not found in this organisation'
            USING ERRCODE = '22023';
    END IF;

    SELECT p.id, p.module_id
      INTO v_permission_id, v_module_id
      FROM public.permissions p
      JOIN public.permission_modules pm
        ON pm.id = p.module_id
     WHERE p.permission_key = p_permission_key
       AND p.is_active = TRUE
       AND pm.is_active = TRUE
     FOR SHARE OF p, pm;

    IF v_permission_id IS NULL THEN
        RAISE EXCEPTION 'Permission not found or inactive'
            USING ERRCODE = '22023';
    END IF;

    -- Require an effective subscription and an active plan that
    -- explicitly includes the permission's module.
    -- Lock the relevant entitlement rows against concurrent changes.
    SELECT os.id
      INTO v_subscription_id
      FROM public.organization_subscriptions os
      JOIN public.subscription_plans sp
        ON sp.id = os.plan_id
      JOIN public.subscription_plan_modules spm
        ON spm.plan_id = sp.id
       AND spm.module_id = v_module_id
     WHERE os.organization_id = p_organization_id
       AND os.status = 'active'
       AND os.starts_at <= CURRENT_TIMESTAMP
       AND (
           os.ends_at IS NULL
           OR CURRENT_TIMESTAMP < os.ends_at
       )
       AND sp.is_active = TRUE
     FOR SHARE OF os, sp, spm;

    IF v_subscription_id IS NULL THEN
        RAISE EXCEPTION
            'Organisation subscription does not entitle this module'
            USING ERRCODE = '42501';
    END IF;

    IF EXISTS (
        SELECT 1
          FROM public.user_permissions up
         WHERE up.organization_id = p_organization_id
           AND up.user_id = p_user_id
           AND up.permission_id = v_permission_id
           AND up.revoked_at IS NULL
    ) THEN
        RAISE EXCEPTION
            'Target user already has this active permission'
            USING ERRCODE = '23505';
    END IF;

    INSERT INTO public.user_permissions (
        organization_id,
        user_id,
        permission_id,
        granted_by,
        reason
    )
    VALUES (
        p_organization_id,
        p_user_id,
        v_permission_id,
        p_actor,
        pg_catalog.btrim(p_reason)
    )
    RETURNING id INTO v_grant_id;

    INSERT INTO public.permission_audit_logs (
        organization_id,
        actor_user_id,
        actor_organization_admin_assignment_id,
        actor_scope,
        action,
        target_user_id,
        before_state,
        after_state,
        reason
    )
    VALUES (
        p_organization_id,
        p_actor,
        v_assignment_id,
        'organization',
        'erp_permission.granted',
        p_user_id,
        NULL,
        pg_catalog.jsonb_build_object(
            'grant_id', v_grant_id,
            'permission_id', v_permission_id,
            'permission_key', p_permission_key,
            'module_id', v_module_id,
            'subscription_id', v_subscription_id,
            'granted_at', CURRENT_TIMESTAMP
        ),
        pg_catalog.btrim(p_reason)
    );

    RETURN v_grant_id;
END;
$function$;


-- ------------------------------------------------------------
-- 2. REVOKE AN EMPLOYEE PERMISSION
-- Subscription entitlement is deliberately NOT required.
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION
public.revoke_organization_user_permission_by_org_admin(
    p_actor uuid,
    p_organization_id uuid,
    p_grant_id uuid,
    p_reason text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
    v_assignment_id uuid;
    v_organization_id uuid;
    v_target_user_id uuid;
    v_permission_id uuid;
    v_permission_key varchar(150);
    v_granted_by uuid;
    v_granted_at timestamp without time zone;
    v_revoked_at timestamp without time zone;
BEGIN
    IF p_actor IS NULL
       OR p_organization_id IS NULL
       OR p_grant_id IS NULL
    THEN
        RAISE EXCEPTION 'Required revocation parameters are missing'
            USING ERRCODE = '22023';
    END IF;

    IF p_reason IS NULL
       OR pg_catalog.length(pg_catalog.btrim(p_reason))
            NOT BETWEEN 1 AND 1000
    THEN
        RAISE EXCEPTION
            'A revocation reason between 1 and 1000 characters is required'
            USING ERRCODE = '22023';
    END IF;

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            'fezher:platform-superadmin-authority', 0
        )
    );

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            'fezher:organization-admin:' ||
            p_organization_id::text, 0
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

    SELECT a.id
      INTO v_assignment_id
      FROM public.organization_admin_assignments a
      JOIN public.users u
        ON u.id = a.user_id
       AND u.organization_id = a.organization_id
     WHERE a.organization_id = p_organization_id
       AND a.user_id = p_actor
       AND a.ended_at IS NULL
       AND u.status = 'active'
     FOR UPDATE OF a, u;

    IF v_assignment_id IS NULL THEN
        RAISE EXCEPTION
            'Active organisation administrator appointment required'
            USING ERRCODE = '42501';
    END IF;

    -- Revoke by grant ID, strictly scoped to the actor's organisation.
    -- The target need not still be active, and subscription expiry
    -- must never prevent removal of an existing permission.
    SELECT
        up.user_id,
        up.permission_id,
        p.permission_key,
        up.granted_by,
        up.granted_at
      INTO
        v_target_user_id,
        v_permission_id,
        v_permission_key,
        v_granted_by,
        v_granted_at
      FROM public.user_permissions up
      JOIN public.permissions p
        ON p.id = up.permission_id
     WHERE up.id = p_grant_id
       AND up.organization_id = p_organization_id
       AND up.revoked_at IS NULL
     FOR UPDATE OF up;

    IF v_target_user_id IS NULL THEN
        RAISE EXCEPTION
            'Active permission grant not found in this organisation'
            USING ERRCODE = '22023';
    END IF;

    UPDATE public.user_permissions
       SET revoked_by = p_actor,
           revoked_at = CURRENT_TIMESTAMP,
           revocation_reason = pg_catalog.btrim(p_reason)
     WHERE id = p_grant_id
       AND organization_id = p_organization_id
       AND revoked_at IS NULL
    RETURNING revoked_at INTO v_revoked_at;

    IF v_revoked_at IS NULL THEN
        RAISE EXCEPTION 'Permission grant could not be revoked'
            USING ERRCODE = '40001';
    END IF;

    INSERT INTO public.permission_audit_logs (
        organization_id,
        actor_user_id,
        actor_organization_admin_assignment_id,
        actor_scope,
        action,
        target_user_id,
        before_state,
        after_state,
        reason
    )
    VALUES (
        p_organization_id,
        p_actor,
        v_assignment_id,
        'organization',
        'erp_permission.revoked',
        v_target_user_id,
        pg_catalog.jsonb_build_object(
            'grant_id', p_grant_id,
            'permission_id', v_permission_id,
            'permission_key', v_permission_key,
            'granted_by', v_granted_by,
            'granted_at', v_granted_at,
            'revoked_at', NULL
        ),
        pg_catalog.jsonb_build_object(
            'grant_id', p_grant_id,
            'permission_id', v_permission_id,
            'permission_key', v_permission_key,
            'revoked_by', p_actor,
            'revoked_at', v_revoked_at,
            'revocation_reason', pg_catalog.btrim(p_reason)
        ),
        pg_catalog.btrim(p_reason)
    );

    RETURN p_grant_id;
END;
$function$;


-- ------------------------------------------------------------
-- 3. FUNCTION OWNERSHIP AND EXECUTION PRIVILEGES
-- ------------------------------------------------------------

ALTER FUNCTION
public.grant_organization_user_permission_by_org_admin(
    uuid, uuid, uuid, varchar, text
) OWNER TO neondb_owner;

ALTER FUNCTION
public.revoke_organization_user_permission_by_org_admin(
    uuid, uuid, uuid, text
) OWNER TO neondb_owner;

REVOKE ALL ON FUNCTION
public.grant_organization_user_permission_by_org_admin(
    uuid, uuid, uuid, varchar, text
) FROM PUBLIC;

REVOKE ALL ON FUNCTION
public.revoke_organization_user_permission_by_org_admin(
    uuid, uuid, uuid, text
) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION
public.grant_organization_user_permission_by_org_admin(
    uuid, uuid, uuid, varchar, text
) TO fezher_app;

GRANT EXECUTE ON FUNCTION
public.revoke_organization_user_permission_by_org_admin(
    uuid, uuid, uuid, text
) TO fezher_app;


-- ------------------------------------------------------------
-- 4. FUNCTION DOCUMENTATION
-- ------------------------------------------------------------

COMMENT ON FUNCTION
public.grant_organization_user_permission_by_org_admin(
    uuid, uuid, uuid, varchar, text
)
IS 'Grants an employee permission through an active organisation-admin appointment, only when the organisation has an effective subscription entitlement for the permission module.';

COMMENT ON FUNCTION
public.revoke_organization_user_permission_by_org_admin(
    uuid, uuid, uuid, text
)
IS 'Revokes an active employee permission through an active organisation-admin appointment. Revocation remains available regardless of subscription entitlement.';

COMMIT;
