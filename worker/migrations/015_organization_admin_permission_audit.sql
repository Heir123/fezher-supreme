BEGIN;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM public.permission_audit_logs
        WHERE actor_scope = 'organization'
    ) THEN
        RAISE EXCEPTION
            'Migration stopped: existing organisation audit rows require verified appointment mapping.';
    END IF;
END;
$$;

ALTER TABLE public.permission_audit_logs
    ADD COLUMN actor_organization_admin_assignment_id uuid;

ALTER TABLE public.permission_audit_logs
    ADD CONSTRAINT permission_audit_logs_actor_organization_admin_assignment_id_fkey
    FOREIGN KEY (actor_organization_admin_assignment_id)
    REFERENCES public.organization_admin_assignments(id)
    ON DELETE RESTRICT;

COMMENT ON COLUMN public.permission_audit_logs.actor_organization_admin_assignment_id
IS 'Exact organisation-admin appointment authorising an organisation-scoped audit action.';

ALTER TABLE public.permission_audit_logs
    DROP CONSTRAINT permission_audit_actor_platform_assignment_check;

ALTER TABLE public.permission_audit_logs
    ADD CONSTRAINT permission_audit_actor_platform_assignment_check
    CHECK (
        (
            actor_scope = 'platform'
            AND actor_platform_assignment_id IS NOT NULL
            AND actor_organization_admin_assignment_id IS NULL
        )
        OR
        (
            actor_scope = 'organization'
            AND actor_platform_assignment_id IS NULL
            AND actor_organization_admin_assignment_id IS NOT NULL
        )
    );

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM public.permission_audit_logs
        WHERE
            (actor_scope = 'platform'
             AND (
                 actor_platform_assignment_id IS NULL
                 OR actor_organization_admin_assignment_id IS NOT NULL
             ))
            OR
            (actor_scope = 'organization'
             AND (
                 actor_platform_assignment_id IS NOT NULL
                 OR actor_organization_admin_assignment_id IS NULL
             ))
    ) THEN
        RAISE EXCEPTION
            'Migration verification failed: invalid audit actor assignment references.';
    END IF;
END;
$$;

COMMIT;