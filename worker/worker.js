 import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

// ================================================================
// ORGANIZATION CLASSIFICATION
// ================================================================

const ORGANIZATION_CATEGORIES = {
  company: [
    "general_business",
    "retail_store",
    "wholesale",
    "distributor",
    "manufacturer",
    "trading_company",
    "service_business",
    "construction",
    "funeral_parlour",
    "automotive",
    "technology",
    "other",
  ],

  healthcare: [
    "hospital",
    "clinic",
    "medical_practice",
    "pharmacy",
    "dental_clinic",
    "laboratory",
    "surgery",
    "physiotherapy",
    "mental_health",
    "veterinary",
    "other",
  ],

  education: [
    "nursery_school",
    "primary_school",
    "secondary_school",
    "high_school",
    "college",
    "university",
    "training_center",
    "technical_college",
    "tutoring_center",
    "other",
  ],

  hospitality: [
    "hotel",
    "guesthouse",
    "lodge",
    "resort",
    "bed_and_breakfast",
    "hostel",
    "serviced_apartments",
    "other",
  ],

  restaurant: [
    "restaurant",
    "cafe",
    "takeaway",
    "catering",
    "bakery",
    "food_truck",
    "bar",
    "other",
  ],

  religious: [
    "church",
    "mosque",
    "temple",
    "ministry",
    "religious_center",
    "other",
  ],

  nonprofit: [
    "ngo",
    "charity",
    "foundation",
    "community_organization",
    "association",
    "other",
  ],

  government: [
    "national_government",
    "municipal",
    "public_agency",
    "public_school",
    "public_healthcare",
    "other",
  ],

  professional: [
    "law_firm",
    "accounting_firm",
    "consulting",
    "marketing_agency",
    "engineering_firm",
    "architecture_firm",
    "recruitment_agency",
    "other",
  ],

  real_estate: [
    "real_estate_agency",
    "property_management",
    "property_developer",
    "rentals",
    "other",
  ],

  transport: [
    "logistics",
    "courier",
    "trucking",
    "taxi",
    "bus_company",
    "car_rental",
    "freight",
    "other",
  ],

  finance: [
    "accounting",
    "insurance",
    "microfinance",
    "lending",
    "investment",
    "financial_advisory",
    "other",
  ],

  agriculture: [
    "farming",
    "livestock",
    "poultry",
    "agribusiness",
    "agro_dealer",
    "agricultural_services",
    "other",
  ],

  fitness: [
    "gym",
    "fitness_center",
    "personal_training",
    "sports_club",
    "wellness_center",
    "other",
  ],

  beauty: [
    "salon",
    "barber",
    "spa",
    "beauty_clinic",
    "cosmetics",
    "other",
  ],

  other: [
    "other",
  ],
};

const DEFAULT_ORGANIZATION_SUBTYPE = {
  company: "general_business",
  healthcare: "clinic",
  education: "primary_school",
  hospitality: "hotel",
  restaurant: "restaurant",
  religious: "church",
  nonprofit: "ngo",
  government: "public_agency",
  professional: "consulting",
  real_estate: "real_estate_agency",
  transport: "logistics",
  finance: "accounting",
  agriculture: "farming",
  fitness: "gym",
  beauty: "salon",
  other: "other",
};

const ORGANIZATION_CATEGORY_ALIASES = {
  company: "company",
  business: "company",

  healthcare: "healthcare",
  hospital: "healthcare",
  clinic: "healthcare",
  medical: "healthcare",

  education: "education",
  school: "education",
  college: "education",
  university: "education",

  hospitality: "hospitality",
  hotel: "hospitality",
  guesthouse: "hospitality",
  lodge: "hospitality",

  restaurant: "restaurant",
  food: "restaurant",
  food_service: "restaurant",
  foodservice: "restaurant",

  religious: "religious",
  religion: "religious",

  nonprofit: "nonprofit",
  ngo: "nonprofit",

  government: "government",
  public_service: "government",

  professional: "professional",
  professional_services: "professional",

  real_estate: "real_estate",
  realestate: "real_estate",

  transport: "transport",
  logistics: "transport",

  finance: "finance",
  insurance: "finance",

  agriculture: "agriculture",
  farming: "agriculture",

  fitness: "fitness",
  wellness: "fitness",

  beauty: "beauty",
  personal_care: "beauty",

  other: "other",
};

function normalizeOrganizationCategory(value) {
  const normalized = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/-/g, "_");

  return ORGANIZATION_CATEGORY_ALIASES[normalized] || null;
}

function getDefaultOrganizationSubtype(category) {
  return DEFAULT_ORGANIZATION_SUBTYPE[category] || "other";
}

function isValidOrganizationSubtype(category, subtype) {
  return (
    Boolean(category) &&
    Boolean(subtype) &&
    Array.isArray(ORGANIZATION_CATEGORIES[category]) &&
    ORGANIZATION_CATEGORIES[category].includes(subtype)
  );
}

function normalizeOrganizationSubtype(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/-/g, "_");
}

function resolveOrganizationClassification(
  categoryValue,
  subtypeValue,
  options = {}
) {
  const category =
    normalizeOrganizationCategory(categoryValue) || "company";

  const hasSubtype =
    subtypeValue !== undefined &&
    subtypeValue !== null &&
    String(subtypeValue).trim() !== "";

  const subtype = hasSubtype
    ? normalizeOrganizationSubtype(subtypeValue)
    : getDefaultOrganizationSubtype(category);

  if (!isValidOrganizationSubtype(category, subtype)) {
    if (options.allowDefaultSubtype && !hasSubtype) {
      return {
        category,
        subtype: getDefaultOrganizationSubtype(category),
      };
    }

    return {
      error: `Invalid organization subtype "${subtype}" for category "${category}"`,
    };
  }

  return {
    category,
    subtype,
  };
}

const DEFAULT_PERSON_TYPES_BY_CATEGORY = {
  company: [
    "Customer",
    "Supplier",
    "Employee",
    "Contact",
    "Other"
  ],
  healthcare: [
    "Patient",
    "Doctor",
    "Nurse",
    "Staff",
    "Customer",
    "Other"
  ],
  education: [
    "Student",
    "Teacher",
    "Parent/Guardian",
    "Staff",
    "Customer",
    "Other"
  ],
  hospitality: [
    "Guest",
    "Staff",
    "Customer",
    "Other"
  ],
  restaurant: [
    "Customer",
    "Staff",
    "Supplier",
    "Other"
  ],
  religious: [
    "Member",
    "Leader",
    "Staff",
    "Other"
  ],
  nonprofit: [
    "Beneficiary",
    "Volunteer",
    "Staff",
    "Other"
  ],
  government: [
    "Citizen",
    "Employee",
    "Contact",
    "Other"
  ],
  professional: [
    "Client",
    "Employee",
    "Contact",
    "Other"
  ],
  other: [
    "Customer",
    "Contact",
    "Other"
  ]
};
export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods":
        "GET, POST, PUT, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers":
        "Content-Type, Authorization, X-Organization-ID",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });


    const url = new URL(request.url);
    const path = url.pathname;

    const sql = env.DATABASE_URL ? neon(env.DATABASE_URL) : null;

        // Central Access Control: serialize all platform-superadmin authority changes.
// Every appointment, termination and relevant account-deactivation transaction
// must acquire this same transaction-scoped lock before changing authority.
const lockPlatformSuperadminAuthority = () => sql`
  SELECT pg_advisory_xact_lock(
    hashtextextended('fezher:platform-superadmin-authority', 0)
  )
`;
// Central Access Control: independent platform superadmin authentication.
    // Platform authority does not depend on the user's home organisation.
    const requirePlatformSuperadmin = async () => {
      if (!sql) {
        return {
          error: json(
            { error: "DATABASE_URL is not configured on the Worker" },
            500
          ),
        };
      }

      const authHeader = request.headers.get("Authorization");

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return {
          error: json({ error: "Authentication required" }, 401),
        };
      }

      const token = authHeader.substring(7).trim();
      let tokenUser;

      try {
        tokenUser = await verifyToken(token, env.JWT_SECRET);
      } catch {
        tokenUser = null;
      }

      if (!tokenUser) {
        return {
          error: json({ error: "Invalid or expired token" }, 401),
        };
      }

      if (tokenUser.purpose !== "access") {
        return {
          error: json({ error: "Invalid token purpose" }, 401),
        };
      }

      const userId = tokenUser.userId || null;

      if (!userId) {
        return {
          error: json({ error: "User information is missing from authentication token" }, 401),
        };
      }

      const liveUsers = await sql`
        SELECT id, email, status
        FROM public.users
        WHERE id = ${userId}
        LIMIT 1
      `;

      if (liveUsers.length === 0 || liveUsers[0].status !== "active") {
        return {
          error: json({ error: "Active user account required" }, 403),
        };
      }

      const assignments = await sql`
        SELECT
          id,
          user_id,
          assigned_by,
          assigned_at
        FROM public.platform_superadmin_assignments
        WHERE user_id = ${liveUsers[0].id}
          AND ended_at IS NULL
        LIMIT 1
      `;

      if (assignments.length === 0) {
        return {
          error: json({ error: "Platform superadmin authority required" }, 403),
        };
      }

      return {
        user: {
          id: liveUsers[0].id,
          userId: liveUsers[0].id,
          user_id: liveUsers[0].id,
          email: liveUsers[0].email,
          status: liveUsers[0].status,
        },
        platformAuthority: assignments[0],
      };
    };



    // ============================================================
    // ============================================================
    try {
    // Read-only, server-verified platform authority status.
    if (
      path === "/api/platform/authority" &&
      request.method === "GET"
    ) {
      const platformAuth = await requirePlatformSuperadmin();
      if (platformAuth.error) return platformAuth.error;

      return json({ isPlatformSuperadmin: true });
    }
    // CENTRAL ACCESS CONTROL - PLATFORM SUPERADMIN AUTHORITY
    // ============================================================

    if (
      path === "/api/platform/superadmins" &&
      request.method === "GET"
    ) {
      const platformAuth = await requirePlatformSuperadmin();

      if (platformAuth.error) return platformAuth.error;

      const assignments = await sql`
        SELECT
          a.id,
          a.user_id,
          u.email,
          u.status AS user_status,
          a.assigned_by,
          assigned_by_user.email AS assigned_by_email,
          a.assigned_at,
          a.ended_by,
          ended_by_user.email AS ended_by_email,
          a.ended_at,
          a.end_reason
        FROM public.platform_superadmin_assignments a
        JOIN public.users u
          ON u.id = a.user_id
        LEFT JOIN public.users assigned_by_user
          ON assigned_by_user.id = a.assigned_by
        LEFT JOIN public.users ended_by_user
          ON ended_by_user.id = a.ended_by
        ORDER BY a.assigned_at DESC, a.id
      `;

      return json({ assignments });
    }

    if (
      path === "/api/platform/superadmins" &&
      request.method === "POST"
    ) {
      const platformAuth = await requirePlatformSuperadmin();

      if (platformAuth.error) return platformAuth.error;

      let body;

      try {
        body = await request.json();
      } catch {
        return json({ error: "A valid JSON request body is required" }, 400);
      }

      const targetUserId =
        typeof body.user_id === "string" ? body.user_id.trim() : "";

      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          targetUserId
        )
      ) {
        return json({ error: "A valid target user_id is required" }, 400);
      }

      if (targetUserId === platformAuth.user.id) {
        return json({ error: "You cannot appoint yourself as a platform superadmin" }, 400);
      }

      const appointmentQuery = sql`
        WITH actor AS MATERIALIZED (
          SELECT a.user_id, a.id AS assignment_id
          FROM public.platform_superadmin_assignments a
          JOIN public.users u ON u.id = a.user_id
          WHERE a.user_id = ${platformAuth.user.id}
            AND a.id = ${platformAuth.platformAuthority.id}::uuid
            AND a.ended_at IS NULL
            AND u.status = 'active'
          FOR UPDATE OF a, u
        ),
        target AS MATERIALIZED (
          SELECT u.id, u.email, u.status
          FROM public.users u
                    WHERE u.id = ${targetUserId}
          FOR UPDATE OF u
        ),
        inserted AS (
          INSERT INTO public.platform_superadmin_assignments (
            id,
            user_id,
            assigned_by,
            assigned_at
          )
          SELECT
            gen_random_uuid(),
            target.id,
            actor.user_id,
            NOW()
          FROM actor
          CROSS JOIN target
          WHERE target.status = 'active'
            AND target.id <> actor.user_id
            AND NOT EXISTS (
              SELECT 1
              FROM public.platform_superadmin_assignments existing
              WHERE existing.user_id = target.id
                AND existing.ended_at IS NULL
            )
          RETURNING id, user_id, assigned_by, assigned_at
        ),
        audit AS (
          INSERT INTO public.permission_audit_logs (
            organization_id,
            actor_user_id,
            actor_platform_assignment_id,
            actor_scope,
            action,
            target_user_id,
            platform_assignment_id,
            before_state,
            after_state,
            reason
          )
          SELECT
            NULL,
            inserted.assigned_by,
            actor.assignment_id,
            'platform',
            'platform_superadmin.assigned',
            inserted.user_id,
            inserted.id,
            NULL,
            jsonb_build_object(
              'assignment_id', inserted.id,
              'user_id', inserted.user_id,
              'assigned_at', inserted.assigned_at
            ),
            'Platform superadmin appointment'
          FROM inserted
          CROSS JOIN actor
          RETURNING id
        )
        SELECT
          inserted.id,
          inserted.user_id,
          inserted.assigned_by,
          inserted.assigned_at,
          audit.id AS audit_id
        FROM inserted
        CROSS JOIN audit
      `;

      const appointmentResults = await sql.transaction([
          lockPlatformSuperadminAuthority(),
          appointmentQuery
        ]);
      const appointed = appointmentResults[1];

      if (!appointed || appointed.length === 0) {
        return json({
          error: "Appointment was not completed. Verify the target account is active, has no current platform appointment, and the acting authority remains valid."
        }, 409);
      }

      return json({
        message: "Platform superadmin appointed successfully",
        assignment: appointed[0]
      }, 201);
    }

    const platformSuperadminIdMatch = path.match(
      /^\/api\/platform\/superadmins\/([0-9a-f-]{36})$/i
    );

    if (
      platformSuperadminIdMatch &&
      request.method === "DELETE"
    ) {
      const platformAuth = await requirePlatformSuperadmin();

      if (platformAuth.error) return platformAuth.error;

      const assignmentId = platformSuperadminIdMatch[1];

      let body;

      try {
        body = await request.json();
      } catch {
        return json({ error: "A termination reason is required in the JSON request body" }, 400);
      }

      const reason =
        typeof body.reason === "string" ? body.reason.trim() : "";

      if (!reason || reason.length > 1000) {
        return json({
          error: "A termination reason between 1 and 1000 characters is required"
        }, 400);
      }

      const terminationQuery = sql`
        WITH actor AS MATERIALIZED (
          SELECT a.user_id, a.id AS assignment_id
          FROM public.platform_superadmin_assignments a
          JOIN public.users u ON u.id = a.user_id
          WHERE a.user_id = ${platformAuth.user.id}
            AND a.id = ${platformAuth.platformAuthority.id}::uuid
            AND a.ended_at IS NULL
            AND u.status = 'active'
          FOR UPDATE OF a, u
        ),
        target AS MATERIALIZED (
          SELECT
            a.id,
            a.user_id,
            a.assigned_by,
            a.assigned_at,
            u.status AS user_status
          FROM public.platform_superadmin_assignments a
          JOIN public.users u ON u.id = a.user_id
                    WHERE a.id = ${assignmentId}
            AND a.ended_at IS NULL
          FOR UPDATE OF a, u
        ),
        active_count AS MATERIALIZED (
          SELECT COUNT(*)::integer AS total
          FROM public.platform_superadmin_assignments a
          JOIN public.users u ON u.id = a.user_id
                    WHERE a.ended_at IS NULL
            AND u.status = 'active'
        ),
        ended AS (
          UPDATE public.platform_superadmin_assignments a
          SET
            ended_by = actor.user_id,
            ended_at = NOW(),
            end_reason = ${reason}
          FROM actor, target, active_count
          WHERE a.id = target.id
            AND a.ended_at IS NULL
            AND (
              target.user_status <> 'active'
              OR active_count.total > 1
            )
          RETURNING
            a.id,
            a.user_id,
            a.assigned_by,
            a.assigned_at,
            a.ended_by,
            a.ended_at,
            a.end_reason
        ),
        audit AS (
          INSERT INTO public.permission_audit_logs (
            organization_id,
            actor_user_id,
            actor_platform_assignment_id,
            actor_scope,
            action,
            target_user_id,
            platform_assignment_id,
            before_state,
            after_state,
            reason
          )
          SELECT
            NULL,
            ended.ended_by,
            actor.assignment_id,
            'platform',
            'platform_superadmin.ended',
            ended.user_id,
            ended.id,
            jsonb_build_object(
              'assignment_id', ended.id,
              'user_id', ended.user_id,
              'assigned_at', ended.assigned_at
            ),
            jsonb_build_object(
              'assignment_id', ended.id,
              'user_id', ended.user_id,
              'ended_at', ended.ended_at,
              'ended_by', ended.ended_by,
              'end_reason', ended.end_reason
            ),
            ended.end_reason
          FROM ended
          CROSS JOIN actor
          RETURNING id
        )
        SELECT ended.*, audit.id AS audit_id
        FROM ended
        CROSS JOIN audit
      `;

      const terminationResults = await sql.transaction([
          lockPlatformSuperadminAuthority(),
          terminationQuery
        ]);
      const terminated = terminationResults[1];

      if (!terminated || terminated.length === 0) {
        return json({
          error: "Termination was not completed. The assignment may not exist, may already have ended, your authority may have changed, or this may be the last active platform superadmin."
        }, 409);
      }

      return json({
        message: "Platform superadmin authority ended successfully",
        assignment: terminated[0]
      });
    }
    // ============================================================
    // CENTRAL ACCESS CONTROL - PLATFORM-MANAGED ERP PERMISSIONS
    // All grants and revocations require an active platform superadmin.
    const permissionUuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (
      path === "/api/platform/organization-permissions" &&
      request.method === "POST"
    ) {
      const platformAuth = await requirePlatformSuperadmin();
      if (platformAuth.error) return platformAuth.error;

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "A valid JSON request body is required" }, 400);
      }

      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return json({ error: "A JSON object is required" }, 400);
      }

      const organizationId =
        typeof body.organization_id === "string"
          ? body.organization_id.trim()
          : "";
      const userId =
        typeof body.user_id === "string" ? body.user_id.trim() : "";
      const permissionKey =
        typeof body.permission_key === "string"
          ? body.permission_key.trim()
          : "";
      const reason =
        typeof body.reason === "string" ? body.reason.trim() : "";

      if (
        !permissionUuidRegex.test(organizationId) ||
        !permissionUuidRegex.test(userId)
      ) {
        return json({ error: "A valid organization_id and user_id are required" }, 400);
      }

      if (
        permissionKey.length > 150 ||
        !/^[a-z][a-z0-9_]*([.][a-z][a-z0-9_]*)+$/.test(permissionKey)
      ) {
        return json({ error: "A valid permission_key is required" }, 400);
      }

      if (reason.length < 1 || reason.length > 1000) {
        return json({ error: "A grant reason between 1 and 1000 characters is required" }, 400);
      }

      try {
        const result = await sql`
          SELECT public.grant_organization_user_permission(
            ${platformAuth.user.id}::uuid,
            ${platformAuth.platformAuthority.id}::uuid,
            ${organizationId}::uuid,
            ${userId}::uuid,
            ${permissionKey}::varchar(150),
            ${reason}::text
          ) AS grant_id
        `;

        if (!result?.[0]?.grant_id) {
          console.error("ERP permission grant returned no grant ID.");
          return json({ error: "The permission grant could not be confirmed" }, 500);
        }

        return json({
          message: "ERP permission granted",
          grant_id: result[0].grant_id,
          organization_id: organizationId,
          user_id: userId,
          permission_key: permissionKey
        }, 201);
      } catch (error) {
        if (error?.code === "23505") {
          return json({ error: "This user already has this active permission in the organization" }, 409);
        }
        if (error?.code === "42501") {
          return json({ error: "Active platform superadmin authority required" }, 403);
        }
        if (error?.code === "22023") {
          return json({ error: "The organization, user or permission was not found or is inactive" }, 404);
        }

        console.error("ERP permission grant failed:", error?.code || "unknown");
        return json({ error: "The permission grant could not be completed" }, 500);
      }
    }

    const permissionGrantRevokeMatch = path.match(
      /^\/api\/platform\/organization-permissions\/([^/]+)\/revoke$/
    );

    if (
      permissionGrantRevokeMatch &&
      request.method === "POST"
    ) {
      const platformAuth = await requirePlatformSuperadmin();
      if (platformAuth.error) return platformAuth.error;

      const grantId = permissionGrantRevokeMatch[1];
      if (!permissionUuidRegex.test(grantId)) {
        return json({ error: "Invalid permission grant ID" }, 400);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "A valid JSON request body is required" }, 400);
      }

      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return json({ error: "A JSON object is required" }, 400);
      }

      const organizationId =
        typeof body.organization_id === "string"
          ? body.organization_id.trim()
          : "";
      const reason =
        typeof body.reason === "string" ? body.reason.trim() : "";

      if (!permissionUuidRegex.test(organizationId)) {
        return json({ error: "A valid organization_id is required" }, 400);
      }

      if (reason.length < 1 || reason.length > 1000) {
        return json({ error: "A revocation reason between 1 and 1000 characters is required" }, 400);
      }

      try {
        const result = await sql`
          SELECT public.revoke_organization_user_permission(
            ${platformAuth.user.id}::uuid,
            ${platformAuth.platformAuthority.id}::uuid,
            ${organizationId}::uuid,
            ${grantId}::uuid,
            ${reason}::text
          ) AS revoked_grant_id
        `;

        if (!result?.[0]?.revoked_grant_id) {
          console.error("ERP permission revocation returned no grant ID.");
          return json({ error: "The permission revocation could not be confirmed" }, 500);
        }

        return json({
          message: "ERP permission revoked",
          grant_id: result[0].revoked_grant_id,
          organization_id: organizationId
        });
      } catch (error) {
        if (error?.code === "42501") {
          return json({ error: "Active platform superadmin authority required" }, 403);
        }
        if (error?.code === "22023") {
          return json({ error: "Active permission grant not found in this organization" }, 404);
        }
        if (error?.code === "40001") {
          return json({ error: "The permission grant changed during revocation. Please retry." }, 409);
        }

        console.error("ERP permission revocation failed:", error?.code || "unknown");
        return json({ error: "The permission revocation could not be completed" }, 500);
      }
    }
    const approvedDelegableActionKeys = new Set([
      "departments.create",
      "departments.update",
      "departments.deactivate",
      "positions.create",
      "positions.update",
      "positions.deactivate"
    ]);
    // CENTRAL ACCESS CONTROL - ORGANISATION ADMIN ACTION CATALOGUE
    // Platform superadmins only. Catalogue history is permanent.
    // ============================================================

    if (
      path === "/api/platform/organization-admin-actions" &&
      request.method === "GET"
    ) {
      const platformAuth = await requirePlatformSuperadmin();
      if (platformAuth.error) return platformAuth.error;

      const actions = await sql`
        SELECT
          action_key,
          action_name,
          description,
          is_delegable,
          is_active,
          created_at,
          updated_at
        FROM public.organization_admin_action_catalogue
        ORDER BY action_key
      `;

      return json({ actions });
    }

    if (
      path === "/api/platform/organization-admin-actions" &&
      request.method === "POST"
    ) {
      const platformAuth = await requirePlatformSuperadmin();
      if (platformAuth.error) return platformAuth.error;

      let body;

      try {
        body = await request.json();
      } catch {
        return json({ error: "A valid JSON request body is required" }, 400);
      }

      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return json({ error: "A JSON object is required" }, 400);
      }

      const actionKey =
        typeof body.action_key === "string" ? body.action_key.trim() : "";

      const actionName =
        typeof body.action_name === "string" ? body.action_name.trim() : "";

      const description =
        body.description === undefined ? null : body.description;

      const isDelegable =
        body.is_delegable === undefined ? false : body.is_delegable;

      const isActive =
        body.is_active === undefined ? false : body.is_active;

      if (!/^[a-z][a-z0-9_]*([.][a-z][a-z0-9_]*)+$/.test(actionKey)) {
        return json({ error: "Invalid action_key format" }, 400);
      }

      if (actionName.length < 1 || actionName.length > 150) {
        return json({ error: "action_name must contain 1 to 150 characters" }, 400);
      }

      if (
        description !== null &&
        (typeof description !== "string" || description.length > 2000)
      ) {
        return json({ error: "description must be null or a string of at most 2000 characters" }, 400);
      }

      if (typeof isDelegable !== "boolean" || typeof isActive !== "boolean") {
        return json({ error: "is_delegable and is_active must be boolean values" }, 400);
      }

      if (isDelegable && !approvedDelegableActionKeys.has(actionKey)) {
        return json({ error: "This action is not approved for delegation" }, 403);
      }

      if (isDelegable && !isActive) {
        return json({ error: "An inactive action cannot be enabled for delegation" }, 400);
      }

      try {
        const createQuery = sql`
          SELECT *
          FROM public.create_organization_admin_action_catalogue(
            ${platformAuth.user.id}::UUID,
            ${actionKey}::VARCHAR(120),
            ${actionName}::VARCHAR(150),
            ${description}::TEXT,
            ${isDelegable}::BOOLEAN,
            ${isActive}::BOOLEAN
          )
        `;

        const created = await createQuery;

        if (!created || created.length === 0 || !created[0].action_key) {
          throw new Error("Catalogue creation returned no action.");
        }

        return json({
          message: "Organisation-admin action created",
          action: created[0]
        }, 201);
      } catch (error) {
        console.error("Catalogue action creation rejected:", error);
        return json({
          error: "Catalogue action creation was rejected. Check authority, action values and whether the key already exists."
        }, 409);
      }
    }

    const organisationAdminActionMatch = path.match(
      /^\/api\/platform\/organization-admin-actions\/(.+)$/
    );

    if (
      organisationAdminActionMatch &&
      request.method === "PUT"
    ) {
      const platformAuth = await requirePlatformSuperadmin();
      if (platformAuth.error) return platformAuth.error;

      let actionKey;

      try {
        actionKey = decodeURIComponent(organisationAdminActionMatch[1]);
      } catch {
        return json({ error: "Invalid action key encoding" }, 400);
      }

      if (!/^[a-z][a-z0-9_]*([.][a-z][a-z0-9_]*)+$/.test(actionKey)) {
        return json({ error: "Invalid action key" }, 400);
      }

      let body;

      try {
        body = await request.json();
      } catch {
        return json({ error: "A valid JSON request body is required" }, 400);
      }

      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return json({ error: "A JSON object is required" }, 400);
      }

      const allowedFields = [
        "action_name",
        "description",
        "is_delegable",
        "is_active"
      ];

      if (Object.keys(body).some(key => !allowedFields.includes(key))) {
        return json({ error: "The request contains unsupported fields. action_key cannot be changed." }, 400);
      }

      if (Object.keys(body).length === 0) {
        return json({ error: "At least one catalogue field must be supplied" }, 400);
      }

      if (
        body.action_name !== undefined &&
        (typeof body.action_name !== "string" ||
         body.action_name.trim().length < 1 ||
         body.action_name.trim().length > 150)
      ) {
        return json({ error: "action_name must contain 1 to 150 characters" }, 400);
      }

      if (
        body.description !== undefined &&
        body.description !== null &&
        (typeof body.description !== "string" || body.description.length > 2000)
      ) {
        return json({ error: "description must be null or a string of at most 2000 characters" }, 400);
      }

      if (
        body.is_delegable !== undefined &&
        typeof body.is_delegable !== "boolean"
      ) {
        return json({ error: "is_delegable must be a boolean" }, 400);
      }

      if (
        body.is_active !== undefined &&
        typeof body.is_active !== "boolean"
      ) {
        return json({ error: "is_active must be a boolean" }, 400);
      }

      if (
        body.is_delegable === true &&
        !approvedDelegableActionKeys.has(actionKey)
      ) {
        return json({ error: "This action is not approved for delegation" }, 403);
      }

      const hasName = body.action_name !== undefined;
      const hasDescription = body.description !== undefined;
      const hasDelegable = body.is_delegable !== undefined;
      const hasActive = body.is_active !== undefined;

      const actionName = hasName ? body.action_name.trim() : null;
      const description = hasDescription ? body.description : null;
      const isDelegable = hasDelegable ? body.is_delegable : null;
      const isActive = hasActive ? body.is_active : null;

      try {
        const updateQuery = sql`
          SELECT *
          FROM public.update_organization_admin_action_catalogue(
            ${platformAuth.user.id}::UUID,
            ${actionKey}::VARCHAR(120),
            ${hasName}::BOOLEAN,
            ${actionName}::VARCHAR(150),
            ${hasDescription}::BOOLEAN,
            ${description}::TEXT,
            ${hasDelegable}::BOOLEAN,
            ${isDelegable}::BOOLEAN,
            ${hasActive}::BOOLEAN,
            ${isActive}::BOOLEAN
          )
        `;

        const updated = await updateQuery;

        if (!updated || updated.length === 0 || !updated[0].action_key) {
          return json({ error: "Catalogue action not found" }, 404);
        }

        return json({
          message: "Organisation-admin action updated",
          action: updated[0]
        });
      } catch (error) {
        console.error("Catalogue action update rejected:", error);
        return json({
          error: "Catalogue action update was rejected. Check authority and action values."
        }, 409);
      }
    }
    // HR - DEPARTMENTS AND POSITIONS ROUTE MATCHING
    // ============================================================

    const departmentIdMatch = path.match(
      /^\/api\/departments\/([^/]+)$/
    );

    const positionIdMatch = path.match(
      /^\/api\/positions\/([^/]+)$/
    );

    const employeeIdMatch = path.match(
      /^\/api\/employees\/([^/]+)$/
    );
    const hrUuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const authorizeOrganisationAdminActions = async (auth, actionKeys) => {
      if (
        !auth?.user?.id ||
        !auth?.organizationId ||
        !Array.isArray(actionKeys) ||
        actionKeys.length === 0
      ) {
        return false;
      }

      const administrators = await sql`
        SELECT EXISTS (
          SELECT 1
          FROM public.organization_admin_assignments a
          JOIN public.users u
            ON u.id = a.user_id
           AND u.organization_id = a.organization_id
          WHERE a.organization_id = ${auth.organizationId}
            AND a.user_id = ${auth.user.id}
            AND a.ended_at IS NULL
            AND u.status = 'active'
        ) AS is_admin
      `;

      if (administrators[0]?.is_admin === true) {
        return true;
      }

      for (const actionKey of actionKeys) {
        const result = await sql`
          SELECT public.organization_admin_delegation_action_is_effective(
            ${auth.organizationId}::uuid,
            ${auth.user.id}::uuid,
            ${actionKey}::varchar(120)
          ) AS allowed
        `;

        if (result[0]?.allowed !== true) {
          return false;
        }
      }

      return true;
    };


    // REALTIME WEBSOCKET CONNECTION
    if (
      path === "/api/realtime/connect" &&
      request.method === "GET" &&
      request.headers.get("Upgrade")?.toLowerCase() === "websocket"
    ) {
      const ticket = url.searchParams.get("ticket");

      if (!ticket) {
        return json({ error: "WebSocket ticket required" }, 401);
      }

      try {
        const claims = await verifyToken(ticket, env.JWT_SECRET);

        const organizationId = claims.organizationId;

        if (
          !organizationId ||
          claims.purpose !== "realtime" ||
          claims.aud !== "fezher-realtime"
        ) {
          throw new Error("Invalid ticket claims");
        }

        const id = env.REALTIME_HUB.idFromName(String(organizationId));
        const stub = env.REALTIME_HUB.get(id);

        return stub.fetch(request);
      } catch (error) {
        return json({ error: "Invalid WebSocket ticket" }, 401);
      }
    }

    if (!env.DATABASE_URL) {
      return json(
        { error: "DATABASE_URL is not configured on the Worker" },
        500
      );
    }



    const requireAuth = async () => {
      const authHeader = request.headers.get("Authorization") || "";

      if (!authHeader.startsWith("Bearer ")) {
        return {
          error: json({ error: "Authentication required" }, 401),
        };
      }

      const token = authHeader.substring(7).trim();

      let tokenUser;

      try {
        tokenUser = await verifyToken(token, env.JWT_SECRET);
      } catch {
        return {
          error: json({ error: "Invalid or expired token" }, 401),
        };
      }

      if (tokenUser.purpose !== "access") {
        return {
          error: json({ error: "Invalid token purpose" }, 401),
        };
      }

      const userId =
        tokenUser.userId ||
        tokenUser.user_id ||
        tokenUser.id ||
        null;

      const tokenOrganizationId =
        tokenUser.organizationId ||
        tokenUser.organization_id ||
        null;

      if (!userId || !tokenOrganizationId) {
        return {
          error: json(
            { error: "Authentication information is incomplete" },
            401
          ),
        };
      }

      const liveUsers = await sql`
        SELECT
          u.id,
          u.organization_id,
          u.email,
          u.name,
          u.role,
          u.status AS user_status,
          o.status AS organization_status
        FROM users u
        JOIN organizations o
          ON o.id = u.organization_id
        WHERE u.id = ${userId}
          AND u.organization_id = ${tokenOrganizationId}
        LIMIT 1
      `;

      if (liveUsers.length === 0) {
        return {
          error: json(
            { error: "Account or organization access is no longer valid" },
            401
          ),
        };
      }

      const liveUser = liveUsers[0];

      if (
        String(liveUser.user_status || "").toLowerCase() !== "active"
      ) {
        return {
          error: json({ error: "User account is inactive" }, 403),
        };
      }

      if (
        String(liveUser.organization_status || "").toLowerCase() !== "active"
      ) {
        return {
          error: json({ error: "Organization is inactive" }, 403),
        };
      }

      const user = {
        ...tokenUser,
        id: liveUser.id,
        userId: liveUser.id,
        user_id: liveUser.id,
        organizationId: liveUser.organization_id,
        organization_id: liveUser.organization_id,
        email: liveUser.email,
        name: liveUser.name,
        role: liveUser.role,
      };

      return {
        user,
        organizationId: liveUser.organization_id,
      };
    };

    // Central Access Control: approved organisation permission evaluator.
    // Role-template assignments do not independently grant ERP permissions.
    const requirePermission = async (permissionKey) => {
      const auth = await requireAuth();

      if (auth.error) {
        return { error: auth.error };
      }

      if (
        typeof permissionKey !== "string" ||
        !/^[a-z][a-z0-9_]*([.][a-z][a-z0-9_]*)+$/.test(permissionKey)
      ) {
        return {
          error: json({ error: "Invalid permission identifier" }, 500),
        };
      }

      const matchingGrants = await sql`
        SELECT p.id
        FROM public.user_permissions up
        JOIN public.permissions p
          ON p.id = up.permission_id
        JOIN public.permission_modules pm
          ON pm.id = p.module_id
        WHERE up.organization_id = ${auth.organizationId}
          AND up.user_id = ${auth.user.id}
          AND p.permission_key = ${permissionKey}
          AND up.revoked_at IS NULL
          AND p.is_active = TRUE
          AND pm.is_active = TRUE
          AND EXISTS (
            SELECT 1
            FROM public.organization_subscriptions os
            JOIN public.subscription_plans sp
              ON sp.id = os.plan_id
            JOIN public.subscription_plan_modules spm
              ON spm.plan_id = sp.id
             AND spm.module_id = pm.id
            WHERE os.organization_id = ${auth.organizationId}
              AND os.status = 'active'
              AND os.starts_at <= CURRENT_TIMESTAMP
              AND (
                os.ends_at IS NULL
                OR CURRENT_TIMESTAMP < os.ends_at
              )
              AND sp.is_active = TRUE
          )
        LIMIT 1
      `;

      if (matchingGrants.length === 0) {
        return {
          error: json(
            { error: "You do not have permission to perform this action" },
            403
          ),
        };
      }

      return { auth };
    };
const broadcastRealtime = async (organizationId, eventData) => {
      try {
        if (!env.REALTIME_HUB || !env.JWT_SECRET || !organizationId) {
          return false;
        }

        const token = await createToken(
          {
            organizationId: String(organizationId),
            purpose: "realtime-broadcast",
            aud: "fezher-realtime-internal",
            event: "data_changed",
            data: eventData,
            exp: Math.floor(Date.now() / 1000) + 60,
          },
          env.JWT_SECRET
        );

        const id = env.REALTIME_HUB.idFromName(String(organizationId));
        const stub = env.REALTIME_HUB.get(id);

        const response = await stub.fetch(
          "https://realtime.internal/_internal/broadcast",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          console.error(
            "Realtime broadcast failed:",
            response.status,
            await response.text()
          );
          return false;
        }

        return true;
      } catch (error) {
        console.error("Realtime broadcast error:", error);
        return false;
      }
    };
      // ============================================================
      // HEALTH CHECK
      // ============================================================


      // ============================================================
      // ============================================================
      // CENTRAL ACCESS CONTROL - ORGANISATION AUTHORITY
      // ============================================================

      if (
        path === "/api/organization/authority" &&
        request.method === "GET"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        try {
          const assignments = await sql`
            SELECT 1 AS authorized
            FROM public.organization_admin_assignments a
            JOIN public.users u
              ON u.id = a.user_id
             AND u.organization_id = a.organization_id
            WHERE a.organization_id = ${auth.organizationId}::uuid
              AND a.user_id = ${auth.user.id}::uuid
              AND a.ended_at IS NULL
              AND u.status = 'active'
            LIMIT 1
          `;

          return json({
            isOrganizationAdmin: assignments.length > 0
          });
        } catch (error) {
          console.error(
            "Organisation authority check failed:",
            error?.code || "unknown"
          );

          return json({
            error: "Organisation authority could not be verified"
          }, 500);
        }
      }

      // ============================================================
      // CENTRAL ACCESS CONTROL - ACTIVE PERMISSION CATALOGUE
      // Direct organisation administrators only.
      // ============================================================

      if (
        path === "/api/permissions/catalogue" &&
        request.method === "GET"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        try {
          const adminCheck = await sql`
            SELECT 1 AS authorized
            FROM public.organization_admin_assignments a
            JOIN public.users u
              ON u.id = a.user_id
             AND u.organization_id = a.organization_id
            WHERE a.organization_id = ${auth.organizationId}::uuid
              AND a.user_id = ${auth.user.id}::uuid
              AND a.ended_at IS NULL
              AND u.status = 'active'
            LIMIT 1
          `;

          if (!adminCheck.length) {
            return json({
              error: "Active organisation administrator authority required"
            }, 403);
          }

          const permissions = await sql`
            SELECT
              p.id,
              p.permission_key,
              p.permission_name,
              p.description,
              pm.module_key,
              pm.module_name,
              pm.description AS module_description
            FROM public.permissions p
            JOIN public.permission_modules pm
              ON pm.id = p.module_id
            WHERE p.is_active = TRUE
              AND pm.is_active = TRUE
            ORDER BY
              pm.module_name ASC,
              p.permission_name ASC,
              p.permission_key ASC
          `;

          return json({
            permissions: permissions || [],
            count: permissions?.length || 0
          });
        } catch (error) {
          console.error(
            "Permission catalogue retrieval failed:",
            error?.code || "unknown"
          );

          return json({
            error: "The permission catalogue could not be loaded"
          }, 500);
        }
      }
      // ORGANISATION ADMIN: PERMISSIONS INCLUDED IN THE EFFECTIVE SUBSCRIPTION
      if (
        path === "/api/organization/permissions/entitled-catalogue" &&
        request.method === "GET"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        try {
          const adminCheck = await sql`
            SELECT 1 AS authorized
              FROM public.organization_admin_assignments a
              JOIN public.users u
                ON u.id = a.user_id
               AND u.organization_id = a.organization_id
             WHERE a.organization_id = ${auth.organizationId}::uuid
               AND a.user_id = ${auth.user.id}::uuid
               AND a.ended_at IS NULL
               AND u.status = 'active'
             LIMIT 1
          `;

          if (!adminCheck?.length) {
            return json({
              error: "Active organisation administrator authority required"
            }, 403);
          }

          const subscriptions = await sql`
            SELECT
              os.id AS subscription_id,
              os.plan_id
            FROM public.organization_subscriptions os
            JOIN public.subscription_plans sp
              ON sp.id = os.plan_id
            WHERE os.organization_id = ${auth.organizationId}::uuid
              AND os.status = 'active'
              AND os.starts_at <= CURRENT_TIMESTAMP
              AND (
                os.ends_at IS NULL
                OR CURRENT_TIMESTAMP < os.ends_at
              )
              AND sp.is_active = TRUE
            LIMIT 1
          `;

          if (!subscriptions?.length) {
            return json({
              permissions: [],
              count: 0,
              entitlement_active: false
            });
          }

          const permissions = await sql`
            SELECT
              p.id,
              p.permission_key,
              p.permission_name,
              p.description,
              pm.module_key,
              pm.module_name,
              pm.description AS module_description
            FROM public.permissions p
            JOIN public.permission_modules pm
              ON pm.id = p.module_id
            JOIN public.subscription_plan_modules spm
              ON spm.module_id = pm.id
             AND spm.plan_id = ${subscriptions[0].plan_id}::uuid
            WHERE p.is_active = TRUE
              AND pm.is_active = TRUE
            ORDER BY
              pm.module_name ASC,
              p.permission_name ASC,
              p.permission_key ASC
          `;

          return json({
            permissions: permissions || [],
            count: permissions?.length || 0,
            entitlement_active: true,
            subscription_id: subscriptions[0].subscription_id
          });
        } catch (error) {
          console.error(
            "Entitled permission catalogue retrieval failed:",
            error?.code || "unknown"
          );

          return json({
            error: "The subscription permission catalogue could not be loaded"
          }, 500);
        }
      }
      // CENTRAL ACCESS CONTROL - PERMISSION REQUEST WORKFLOW
      // Organisation administrators submit; platform superadmins review.
      // ============================================================

      // SUBMIT AN ORGANISATION PERMISSION REQUEST
      if (
        path === "/api/organization-permission-requests" &&
        request.method === "POST"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "A valid JSON request body is required" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "A JSON object is required" }, 400);
        }

        const targetUserId =
          typeof body.target_user_id === "string"
            ? body.target_user_id.trim()
            : "";

        const permissionKey =
          typeof body.permission_key === "string"
            ? body.permission_key.trim()
            : "";

        const reason =
          typeof body.reason === "string"
            ? body.reason.trim()
            : "";

        if (!permissionUuidRegex.test(targetUserId)) {
          return json({ error: "A valid target_user_id is required" }, 400);
        }

        if (
          permissionKey.length > 150 ||
          !/^[a-z][a-z0-9_]*([.][a-z][a-z0-9_]*)+$/.test(permissionKey)
        ) {
          return json({ error: "A valid permission_key is required" }, 400);
        }

        if (reason.length < 1 || reason.length > 1000) {
          return json({
            error: "A request reason between 1 and 1000 characters is required"
          }, 400);
        }

        try {
          const result = await sql`
            SELECT public.submit_organization_permission_request(
              ${auth.user.id}::uuid,
              ${auth.organizationId}::uuid,
              ${targetUserId}::uuid,
              ${permissionKey}::varchar,
              ${reason}::text
            ) AS request_id
          `;

          if (!result?.[0]?.request_id) {
            console.error("Permission request submission returned no request ID.");
            return json({
              error: "The permission request could not be confirmed"
            }, 500);
          }

          return json({
            message: "Permission request submitted for platform review",
            request_id: result[0].request_id,
            organization_id: auth.organizationId,
            target_user_id: targetUserId,
            permission_key: permissionKey,
            status: "pending"
          }, 201);

        } catch (error) {
          if (error?.code === "23505") {
            return json({
              error: "A pending request already exists or the target user already has this permission"
            }, 409);
          }

          if (error?.code === "42501") {
            return json({
              error: "Only an active organisation administrator may submit permission requests"
            }, 403);
          }

          if (error?.code === "22023") {
            return json({
              error: "The organisation, target user or permission is invalid or inactive"
            }, 400);
          }

          console.error(
            "Permission request submission failed:",
            error?.code || "unknown"
          );

          return json({
            error: "The permission request could not be submitted"
          }, 500);
        }
      }

      // READ REQUEST HISTORY - DIRECT ORGANISATION ADMINISTRATORS ONLY
      if (
        path === "/api/organization-permission-requests" &&
        request.method === "GET"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        try {
          const adminCheck = await sql`
            SELECT 1 AS authorized
              FROM public.organization_admin_assignments a
              JOIN public.users u
                ON u.id = a.user_id
               AND u.organization_id = a.organization_id
             WHERE a.organization_id = ${auth.organizationId}::uuid
               AND a.user_id = ${auth.user.id}::uuid
               AND a.ended_at IS NULL
               AND u.status = 'active'
             LIMIT 1
          `;

          if (!adminCheck?.length) {
            return json({
              error: "Active organisation administrator authority required"
            }, 403);
          }

          const requests = await sql`
  SELECT *
  FROM public.get_organization_permission_requests_for_admin(
    ${auth.user.id}::uuid,
    ${auth.organizationId}::uuid
  )
`;

          return json({
            requests: requests || [],
            count: requests?.length || 0
          });

        } catch (error) {
          if (error?.code === "42501") {
            return json({
              error: "Active organisation administrator authority required"
            }, 403);
          }

          console.error(
            "Organisation permission request history failed:",
            error?.code || "unknown"
          );

          return json({
            error: "Permission request history could not be loaded"
          }, 500);
        }
      }

      // GRANT AN EMPLOYEE PERMISSION THROUGH ORGANISATION IT ADMIN
      const organizationUserPermissionGrantMatch = path.match(
        /^\/api\/organization\/users\/([^/]+)\/permissions$/
      );

      if (
        organizationUserPermissionGrantMatch &&
        request.method === "POST"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        const targetUserId = organizationUserPermissionGrantMatch[1];

        if (!permissionUuidRegex.test(targetUserId)) {
          return json({ error: "A valid user ID is required" }, 400);
        }

        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "A valid JSON request body is required" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "A JSON object is required" }, 400);
        }

        const permissionKey =
          typeof body.permission_key === "string"
            ? body.permission_key.trim()
            : "";

        const reason =
          typeof body.reason === "string"
            ? body.reason.trim()
            : "";

        if (
          permissionKey.length > 150 ||
          !/^[a-z][a-z0-9_]*([.][a-z][a-z0-9_]*)+$/.test(permissionKey)
        ) {
          return json({ error: "A valid permission_key is required" }, 400);
        }

        if (reason.length < 1 || reason.length > 1000) {
          return json({
            error: "A grant reason between 1 and 1000 characters is required"
          }, 400);
        }

        try {
          const result = await sql`
            SELECT public.grant_organization_user_permission_by_org_admin(
              ${auth.user.id}::uuid,
              ${auth.organizationId}::uuid,
              ${targetUserId}::uuid,
              ${permissionKey}::varchar,
              ${reason}::text
            ) AS grant_id
          `;

          if (!result?.[0]?.grant_id) {
            console.error("Organisation permission grant returned no grant ID.");
            return json({
              error: "The permission grant could not be confirmed"
            }, 500);
          }

          return json({
            message: "Employee permission granted",
            grant_id: result[0].grant_id,
            organization_id: auth.organizationId,
            target_user_id: targetUserId,
            permission_key: permissionKey
          }, 201);

        } catch (error) {
          if (error?.code === "23505") {
            return json({
              error: "The target user already has this active permission"
            }, 409);
          }

          if (error?.code === "42501") {
            return json({
              error: "Active organisation administrator authority and module entitlement are required"
            }, 403);
          }

          if (error?.code === "22023") {
            return json({
              error: "The organisation, target user or permission is invalid or inactive"
            }, 400);
          }

          console.error(
            "Organisation permission grant failed:",
            error?.code || "unknown"
          );

          return json({
            error: "The employee permission could not be granted"
          }, 500);
        }
      }

      // REVOKE AN EMPLOYEE PERMISSION THROUGH ORGANISATION IT ADMIN
      const organizationPermissionRevokeMatch = path.match(
        /^\/api\/organization\/permissions\/([^/]+)\/revoke$/
      );

      if (
        organizationPermissionRevokeMatch &&
        request.method === "POST"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        const grantId = organizationPermissionRevokeMatch[1];

        if (!permissionUuidRegex.test(grantId)) {
          return json({ error: "A valid permission grant ID is required" }, 400);
        }

        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "A valid JSON request body is required" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "A JSON object is required" }, 400);
        }

        const reason =
          typeof body.reason === "string"
            ? body.reason.trim()
            : "";

        if (reason.length < 1 || reason.length > 1000) {
          return json({
            error: "A revocation reason between 1 and 1000 characters is required"
          }, 400);
        }

        try {
          const result = await sql`
            SELECT public.revoke_organization_user_permission_by_org_admin(
              ${auth.user.id}::uuid,
              ${auth.organizationId}::uuid,
              ${grantId}::uuid,
              ${reason}::text
            ) AS grant_id
          `;

          if (!result?.[0]?.grant_id) {
            console.error("Organisation permission revocation returned no grant ID.");
            return json({
              error: "The permission revocation could not be confirmed"
            }, 500);
          }

          return json({
            message: "Employee permission revoked",
            grant_id: result[0].grant_id,
            organization_id: auth.organizationId
          });

        } catch (error) {
          if (error?.code === "42501") {
            return json({
              error: "Active organisation administrator authority required"
            }, 403);
          }

          if (error?.code === "22023") {
            return json({
              error: "The active permission grant was not found in this organisation"
            }, 404);
          }

          if (error?.code === "40001") {
            return json({
              error: "The permission grant changed concurrently. Please retry."
            }, 409);
          }

          console.error(
            "Organisation permission revocation failed:",
            error?.code || "unknown"
          );

          return json({
            error: "The employee permission could not be revoked"
          }, 500);
        }
      }

      // READ ACTIVE PERMISSION GRANTS FOR AN ORGANISATION USER
      const organizationUserPermissionsMatch = path.match(
        /^\/api\/organization\/users\/([^/]+)\/permissions$/
      );

      if (
        organizationUserPermissionsMatch &&
        request.method === "GET"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        const targetUserId = organizationUserPermissionsMatch[1];

        if (!permissionUuidRegex.test(targetUserId)) {
          return json({ error: "A valid user ID is required" }, 400);
        }

        try {
          const adminCheck = await sql`
            SELECT 1 AS authorized
              FROM public.organization_admin_assignments a
              JOIN public.users u
                ON u.id = a.user_id
               AND u.organization_id = a.organization_id
             WHERE a.organization_id = ${auth.organizationId}::uuid
               AND a.user_id = ${auth.user.id}::uuid
               AND a.ended_at IS NULL
               AND u.status = 'active'
             LIMIT 1
          `;

          if (!adminCheck?.length) {
            return json({
              error: "Active organisation administrator authority required"
            }, 403);
          }

          const targetUsers = await sql`
            SELECT id, status
              FROM public.users
             WHERE id = ${targetUserId}::uuid
               AND organization_id = ${auth.organizationId}::uuid
             LIMIT 1
          `;

          if (!targetUsers?.length) {
            return json({ error: "User not found in this organisation" }, 404);
          }

          const grants = await sql`
            SELECT
              up.id AS grant_id,
              up.user_id,
              up.permission_id,
              p.permission_key,
              p.permission_name,
              p.description AS permission_description,
              pm.module_key,
              pm.module_name,
              p.is_active AS permission_is_active,
              pm.is_active AS module_is_active,
              up.granted_by,
              up.granted_at,
              up.reason
            FROM public.user_permissions up
            JOIN public.permissions p
              ON p.id = up.permission_id
            JOIN public.permission_modules pm
              ON pm.id = p.module_id
            WHERE up.organization_id = ${auth.organizationId}::uuid
              AND up.user_id = ${targetUserId}::uuid
              AND up.revoked_at IS NULL
            ORDER BY
              pm.module_name ASC,
              p.permission_name ASC,
              up.granted_at ASC
          `;

          return json({
            user_id: targetUserId,
            user_status: targetUsers[0].status,
            permissions: grants || [],
            count: grants?.length || 0
          });
        } catch (error) {
          console.error(
            "Organisation user permission retrieval failed:",
            error?.code || "unknown"
          );

          return json({
            error: "The user's permissions could not be loaded"
          }, 500);
        }
      }
      // PLATFORM REVIEW QUEUE
      if (
        path === "/api/platform/organization-permission-requests" &&
        request.method === "GET"
      ) {
        const platformAuth = await requirePlatformSuperadmin();
        if (platformAuth.error) return platformAuth.error;

        try {
          const requests = await sql`
  SELECT *
  FROM public.get_platform_organization_permission_requests(
    ${platformAuth.user.id}::uuid,
    ${platformAuth.platformAuthority.id}::uuid
  )
`;

          return json({
            requests: requests || [],
            count: requests?.length || 0
          });

        } catch (error) {
          if (error?.code === "42501") {
            return json({
              error: "Active platform superadministrator authority required"
            }, 403);
          }

          console.error(
            "Platform permission request queue failed:",
            error?.code || "unknown"
          );

          return json({
            error: "The platform permission request queue could not be loaded"
          }, 500);
        }
      }

      // APPROVE OR REJECT REQUEST ROUTES
      const permissionRequestDecisionMatch = path.match(
        /^\/api\/platform\/organization-permission-requests\/([^/]+)\/(approve|reject)$/
      );

      if (
        permissionRequestDecisionMatch &&
        request.method === "POST"
      ) {
        const platformAuth = await requirePlatformSuperadmin();
        if (platformAuth.error) return platformAuth.error;

        const requestId = permissionRequestDecisionMatch[1];
        const decision = permissionRequestDecisionMatch[2];

        if (!permissionUuidRegex.test(requestId)) {
          return json({ error: "Invalid permission request ID" }, 400);
        }

        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "A valid JSON request body is required" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "A JSON object is required" }, 400);
        }

        const reviewReason =
          typeof body.review_reason === "string"
            ? body.review_reason.trim()
            : "";

        if (reviewReason.length < 1 || reviewReason.length > 1000) {
          return json({
            error: "A review reason between 1 and 1000 characters is required"
          }, 400);
        }

        try {
          if (decision === "approve") {
            const result = await sql`
              SELECT public.approve_organization_permission_request(
                ${platformAuth.user.id}::uuid,
                ${platformAuth.platformAuthority.id}::uuid,
                ${requestId}::uuid,
                ${reviewReason}::text
              ) AS grant_id
            `;

            if (!result?.[0]?.grant_id) {
              console.error("Permission request approval returned no grant ID.");

              return json({
                error: "The permission request approval could not be confirmed"
              }, 500);
            }

            return json({
              message: "Permission request approved and permission granted",
              request_id: requestId,
              grant_id: result[0].grant_id,
              status: "approved"
            });
          }

          const result = await sql`
            SELECT public.reject_organization_permission_request(
              ${platformAuth.user.id}::uuid,
              ${platformAuth.platformAuthority.id}::uuid,
              ${requestId}::uuid,
              ${reviewReason}::text
            ) AS rejected_request_id
          `;

          if (!result?.[0]?.rejected_request_id) {
            console.error("Permission request rejection returned no request ID.");

            return json({
              error: "The permission request rejection could not be confirmed"
            }, 500);
          }

          return json({
            message: "Permission request rejected",
            request_id: result[0].rejected_request_id,
            status: "rejected"
          });

        } catch (error) {
          if (error?.code === "42501") {
            return json({
              error: "Platform authority is insufficient for this decision"
            }, 403);
          }

          if (error?.code === "22023") {
            return json({
              error: "Permission request not found or invalid"
            }, 404);
          }

          if (error?.code === "55000") {
            return json({
              error: "This permission request has already been reviewed"
            }, 409);
          }

          if (error?.code === "23505") {
            return json({
              error: "The target user already has this active permission"
            }, 409);
          }

          if (error?.code === "40001") {
            return json({
              error: "The permission request changed during review. Please retry."
            }, 409);
          }

          console.error(
            `Permission request ${decision} failed:`,
            error?.code || "unknown"
          );

          return json({
            error: `The permission request could not be ${decision === "approve" ? "approved" : "rejected"}`
          }, 500);
        }
      }
      // ISSUE SHORT-LIVED REALTIME TICKET
      if (path === "/api/realtime/ticket" && request.method === "POST") {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        const ticket = await createToken(
          {
            userId: auth.user.userId || auth.user.id,
            organizationId: auth.organizationId,
            purpose: "realtime",
            aud: "fezher-realtime",
            jti: crypto.randomUUID(),
            exp: Math.floor(Date.now() / 1000) + 60,
          },
          env.JWT_SECRET
        );

        return json({
          success: true,
          ticket,
          expiresIn: 60,
        });
      }

      if (
        path === "/api/platform/diagnostics/database-identity" &&
        request.method === "GET"
      ) {
        const platformAuth = await requirePlatformSuperadmin();
        if (platformAuth.error) return platformAuth.error;

        const identity = await sql`
          SELECT
            current_user::text AS current_user,
            session_user::text AS session_user,
            (current_user = 'neondb_owner') AS is_neondb_owner,
            pg_has_role(
              current_user,
              'neondb_owner',
              'MEMBER'
            ) AS is_member_of_neondb_owner,
            has_table_privilege(
              current_user,
              'public.user_permissions',
              'INSERT'
            ) AS can_insert_user_permissions,
            has_table_privilege(
              current_user,
              'public.user_permissions',
              'UPDATE'
            ) AS can_update_user_permissions,
            has_table_privilege(
              current_user,
              'public.permission_audit_logs',
              'INSERT'
            ) AS can_insert_permission_audit_logs
        `;

        return json({
          success: true,
          database: identity[0] || null,
        });
      }
      if (path === "/health" && request.method === "GET") {
        const result = await sql`SELECT 1 AS connected`;

        return json({
          status: "healthy",
          database:
            result[0]?.connected === 1 ? "connected" : "unknown",
        });
      }

// ============================================================
      // GET ALL ORGANIZATIONS
      // ============================================================

      if (path === "/api/organizations" && request.method === "GET") {
        const result = await sql`
          SELECT
            id,
            name,
            slug,
            currency,
            organization_type,
            organization_category,
            organization_subtype
          FROM organizations
          ORDER BY name ASC
        `;

        return json({ organizations: result });
      }

      // ============================================================
      // GET ORGANIZATION BY SLUG
      // ============================================================

      if (
        path.startsWith("/api/organizations/slug/") &&
        request.method === "GET"
      ) {
        const slug = decodeURIComponent(
          path.replace("/api/organizations/slug/", "")
        );

        if (!slug) {
          return json(
            { error: "Organization slug is required" },
            400
          );
        }

        const result = await sql`
          SELECT
            id,
            name,
            slug,
            currency,
            organization_type,
            organization_category,
            organization_subtype,
            (logo_key IS NOT NULL) AS has_logo,
            created_at
          FROM organizations
          WHERE slug = ${slug}
          LIMIT 1
        `;

        if (result.length === 0) {
          return json({ error: "Organization not found" }, 404);
        }

        return json({ organization: result[0] });
      }

      // ============================================================
      // LOGIN
      // ============================================================

      if (
        (path === "/api/auth/login" || path === "/auth/login") &&
        request.method === "POST"
      ) {
        const body = await request.json();

        const email = String(body.email || "")
          .trim()
          .toLowerCase();

        const password = String(body.password || "");

        const organizationId = body.organizationId || null;

        const organizationSlug = body.organizationSlug || null;

        if (!email || !password) {
          return json(
            { error: "Email and password are required" },
            400
          );
        }

        const uuidRegex =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        const looksLikeUuid =
          organizationId &&
          uuidRegex.test(String(organizationId));

        const effectiveSlug =
          organizationSlug ||
          (!looksLikeUuid && organizationId) ||
          null;

        let users;

        if (looksLikeUuid) {
          users = await sql`
            SELECT
              u.id,
              u.email,
              u.password_hash,
              u.name,
              u.role,
              u.status AS user_status,
              o.status AS organization_status,

              o.id AS organization_id,
              o.name AS organization_name,
              o.slug AS organization_slug,
              o.currency AS organization_currency,
              o.organization_type,
              o.organization_category,
              o.organization_subtype

            FROM users u

            JOIN organizations o
              ON u.organization_id = o.id

            WHERE LOWER(u.email) = ${email}
              AND o.id = ${organizationId}

            LIMIT 1
          `;
        } else if (effectiveSlug) {
          users = await sql`
            SELECT
              u.id,
              u.email,
              u.password_hash,
              u.name,
              u.role,
              u.status AS user_status,
              o.status AS organization_status,

              o.id AS organization_id,
              o.name AS organization_name,
              o.slug AS organization_slug,
              o.currency AS organization_currency,
              o.organization_type,
              o.organization_category,
              o.organization_subtype

            FROM users u

            JOIN organizations o
              ON u.organization_id = o.id

            WHERE LOWER(u.email) = ${email}
              AND o.slug = ${effectiveSlug}

            LIMIT 1
          `;
        } else {
          return json(
            { error: "Organization is required" },
            400
          );
        }

        if (users.length === 0) {
          return json(
            { error: "Invalid email, password, or organization" },
            401
          );
        }

        const user = users[0];

        const passwordValid = await bcrypt.compare(
          password,
          user.password_hash
        );

        if (!passwordValid) {
          return json(
            { error: "Invalid email, password, or organization" },
            401
          );
        }

        if (
          String(user.user_status || "").toLowerCase() !== "active"
        ) {
          return json(
            { error: "User account is inactive" },
            403
          );
        }

        if (
          String(user.organization_status || "").toLowerCase() !== "active"
        ) {
          const platformAuthority = await sql`
            SELECT EXISTS (
              SELECT 1
              FROM public.platform_superadmin_assignments
              WHERE user_id = ${user.id}
                AND ended_at IS NULL
            ) AS is_platform_superadmin
          `;

          if (platformAuthority[0]?.is_platform_superadmin !== true) {
            return json(
              { error: "Organization is inactive" },
              403
            );
          }
        }

        const token = await createToken(
          {
            purpose: "access",
            userId: user.id,
            organizationId: user.organization_id,
            email: user.email,
            role: user.role,
            exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
          },
          env.JWT_SECRET
        );

        return json({
          success: true,
          token,

          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          },

          organization: {
            id: user.organization_id,
            name: user.organization_name,
            slug: user.organization_slug,
            currency: user.organization_currency,

            organization_type:
              user.organization_type || "company",

            organization_category:
              user.organization_category ||
              user.organization_type ||
              "company",

            organization_subtype:
              user.organization_subtype ||
              "general_business",
          },
        });
      }

      // ============================================================
      // SIGNUP
      // ============================================================

      if (
        (path === "/api/auth/signup" || path === "/auth/signup") &&
        request.method === "POST"
      ) {
        const body = await request.json();

        const email = String(
          body.adminEmail || body.email || ""
        )
          .trim()
          .toLowerCase();

        const password = String(
          body.adminPassword || body.password || ""
        );

        const name = String(
          body.adminName || body.name || ""
        ).trim();

        const organizationSlug = String(
          body.orgSlug ||
            body.organizationSlug ||
            body.organization ||
            ""
        )
          .trim()
          .toLowerCase()
          .replace(/\s+/g, "-");

        const organizationName = String(
          body.orgName || body.organizationName || ""
        ).trim();

        // ----------------------------------------------------------
        // ORGANIZATION CATEGORY / SUBTYPE
        // ----------------------------------------------------------

        const categoryInput =
          body.organizationCategory ??
          body.organization_category ??
          body.organizationType ??
          body.organization_type ??
          "company";

        const subtypeInput =
          body.organizationSubtype ??
          body.organization_subtype;

        const classification =
          resolveOrganizationClassification(
            categoryInput,
            subtypeInput,
            {
              allowDefaultSubtype: true,
            }
          );

        if (classification.error) {
          return json(
            {
              error: classification.error,
            },
            400
          );
        }

        const organizationCategory =
          classification.category;

        const organizationSubtype =
          classification.subtype;

        if (
          !email ||
          !password ||
          !organizationName ||
          !organizationSlug ||
          !name
        ) {
          return json(
            {
              error:
                "Organization name, organization slug, administrator name, email, and password are required",
            },
            400
          );
        }

        if (password.length < 8) {
          return json(
            { error: "Password must be at least 8 characters" },
            400
          );
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
          return json(
            { error: "Please provide a valid email address" },
            400
          );
        }

        const existingOrg = await sql`
          SELECT id, name, slug
          FROM organizations
          WHERE LOWER(slug) = ${organizationSlug}
          LIMIT 1
        `;

        if (existingOrg.length > 0) {
          return json(
            { error: "Organization slug already exists" },
            409
          );
        }

        const existingUser = await sql`
          SELECT id, email
          FROM users
          WHERE LOWER(email) = ${email}
          LIMIT 1
        `;

        if (existingUser.length > 0) {
          return json(
            { error: "Email address already exists" },
            409
          );
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const organizationResult = await sql`
          INSERT INTO organizations (
            name,
            slug,
            status,
            currency,
            currency_symbol,
            organization_type,
            organization_category,
            organization_subtype
          )
          VALUES (
            ${organizationName},
            ${organizationSlug},
            'active',
            'ZAR',
            'R',
            ${organizationCategory},
            ${organizationCategory},
            ${organizationSubtype}
          )
          RETURNING
            id,
            name,
            slug,
            status,
            currency,
            currency_symbol,
            organization_type,
            organization_category,
            organization_subtype,
            created_at
        `;

        if (organizationResult.length === 0) {
          return json(
            { error: "Failed to create organization" },
            500
          );
        }

        const organization = organizationResult[0];

        let user;

        try {
          const userResult = await sql`
            INSERT INTO users (
              email,
              password_hash,
              organization_id,
              name,
              role,
              status
            )
            VALUES (
              ${email},
              ${passwordHash},
              ${organization.id},
              ${name},
              'superadmin',
              'active'
            )
            RETURNING
              id,
              email,
              name,
              role,
              status,
              organization_id
          `;

          if (userResult.length === 0) {
            throw new Error(
              "Failed to create administrator account"
            );
          }

          user = userResult[0];
        } catch (userError) {
          try {
            await sql`
              DELETE FROM organizations
              WHERE id = ${organization.id}
            `;
          } catch (cleanupError) {
            console.error(
              "Organization cleanup failed:",
              cleanupError
            );
          }

          throw userError;
        }

        const token = await createToken(
          {
            purpose: "access",
            userId: user.id,
            organizationId: organization.id,
            email: user.email,
            role: user.role,
            exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
          },
          env.JWT_SECRET
        );

        return json(
          {
            success: true,

            message:
              "Organization and administrator account created successfully",

            token,

            user: {
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role,
              status: user.status,
              organization_id: user.organization_id,
            },

            organization: {
              id: organization.id,
              name: organization.name,
              slug: organization.slug,
              status: organization.status,
              currency: organization.currency,
              currency_symbol: organization.currency_symbol,

              organization_type:
                organization.organization_type,

              organization_category:
                organization.organization_category,

              organization_subtype:
                organization.organization_subtype,

              created_at: organization.created_at,
            },
          },
          201
        );
      }

      // ============================================================
      // DASHBOARD STATS
      // ============================================================

      if (
        (path === "/api/dashboard/stats" ||
          path === "/api/dashboard") &&
        request.method === "GET"
      ) {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        const organizationId = auth.organizationId;

        const requestedOrganizationId =
          request.headers.get("X-Organization-ID");

        if (
          requestedOrganizationId &&
          requestedOrganizationId !== organizationId
        ) {
          return json(
            { error: "Organization access denied" },
            403
          );
        }

        const [
          productsResult,
          lowStockResult,
          customersResult,
          salesResult,
          revenueByCurrencyResult,
        ] = await Promise.all([
          sql`
            SELECT COUNT(*)::int AS count
            FROM products
            WHERE organization_id = ${organizationId}
          `,

          sql`
            SELECT COUNT(*)::int AS count
            FROM products
            WHERE organization_id = ${organizationId}
              AND COALESCE(stock, 0) > 0
              AND COALESCE(stock, 0) < 10
          `,

          sql`
            SELECT COUNT(*)::int AS count
            FROM customers
            WHERE organization_id = ${organizationId}
          `,

          sql`
            SELECT COUNT(*)::int AS count
            FROM sales
            WHERE organization_id = ${organizationId}
          `,

          sql`
            SELECT
              COALESCE(
                NULLIF(UPPER(BTRIM(currency)), ''),
                'UNKNOWN'
              ) AS currency,
              COALESCE(SUM(total_amount), 0) AS revenue
            FROM sales
            WHERE organization_id = ${organizationId}
            GROUP BY
              COALESCE(
                NULLIF(UPPER(BTRIM(currency)), ''),
                'UNKNOWN'
              )
            ORDER BY currency
          `,
        ]);

        return json({
          total_products:
            Number(productsResult[0]?.count || 0),

          low_stock_count:
            Number(lowStockResult[0]?.count || 0),

          total_customers:
            Number(customersResult[0]?.count || 0),

          total_sales:
            Number(salesResult[0]?.count || 0),

          revenue_by_currency:
            revenueByCurrencyResult.map((row) => ({
              currency: row.currency,
              revenue: Number(row.revenue || 0),
            })),
        });
      }

      // ============================================================
      // ============================================================
      // ============================================================
      // CAC: PLATFORM-CONTROLLED ORGANISATION ADMIN ASSIGNMENTS
      // ============================================================

      const orgAdminAssignmentEndMatch = path.match(
        /^\/api\/organization-admin-assignments\/([^/]+)\/end$/
      );

      // PLATFORM SUPERADMIN: LIST ELIGIBLE ORGANISATION ADMIN CANDIDATES
      if (
        path === "/api/organization-admin-assignment-candidates" &&
        request.method === "GET"
      ) {
        const platformAuth = await requirePlatformSuperadmin();
        if (platformAuth.error) return platformAuth.error;

        const organizationId =
          new URL(request.url).searchParams.get("organization_id");

        if (!organizationId || !hrUuidRegex.test(organizationId)) {
          return json({ error: "A valid organization_id is required." }, 400);
        }

        try {
          const organizationRows = await sql`
            SELECT id, status, deactivated_at, archived_at
            FROM organizations
            WHERE id = ${organizationId}::uuid
            LIMIT 1
          `;

          const organization = organizationRows[0];

          if (!organization) {
            return json({ error: "Organization not found." }, 404);
          }

          if (
            String(organization.status || "").toLowerCase() !== "active" ||
            organization.deactivated_at ||
            organization.archived_at
          ) {
            return json({
              error: "Candidates can only be listed for an active organization."
            }, 409);
          }

          const users = await sql`
            SELECT
              u.id,
              u.email,
              u.name,
              u.role,
              u.status,
              u.created_at
            FROM users u
            WHERE u.organization_id = ${organizationId}::uuid
              AND LOWER(COALESCE(u.status, '')) = 'active'
              AND NOT EXISTS (
                SELECT 1
                FROM organization_admin_assignments a
                WHERE a.organization_id = u.organization_id
                  AND a.user_id = u.id
                  AND a.ended_at IS NULL
              )
            ORDER BY u.created_at DESC
          `;

          return json({ users });

        } catch (error) {
          console.error(
            "Organization administrator candidates lookup failed:",
            error?.code || "unknown"
          );

          return json({
            error: "Unable to retrieve organization administrator candidates."
          }, 500);
        }
      }


      // PLATFORM SUPERADMIN: LIST ORGANISATION ADMIN ASSIGNMENTS
      if (
        path === "/api/organization-admin-assignments" &&
        request.method === "GET"
      ) {
        const platformAuth = await requirePlatformSuperadmin();
        if (platformAuth.error) return platformAuth.error;

        const requestedOrganizationId =
          new URL(request.url).searchParams.get("organization_id");

        if (
          requestedOrganizationId !== null &&
          !hrUuidRegex.test(requestedOrganizationId)
        ) {
          return json({ error: "Invalid organization_id." }, 400);
        }

        try {
          const rows = await sql`
            SELECT public.list_organization_admin_assignments_for_platform(
              ${platformAuth.user.id}::uuid,
              ${platformAuth.platformAuthority.id}::uuid,
              ${requestedOrganizationId}::uuid
            ) AS assignments
          `;

          return json({
            assignments: rows[0]?.assignments ?? []
          });

        } catch (error) {
          const code = error?.code;

          console.error(
            "Organization administrator assignment listing failed:",
            code || "unknown"
          );

          if (code === "42501") {
            return json({
              error: "Active platform superadmin authority required."
            }, 403);
          }

          if (code === "22023") {
            return json({
              error: "Invalid organization assignment request."
            }, 400);
          }

          return json({
            error: "Unable to retrieve administrator assignments."
          }, 500);
        }
      }

      // PLATFORM SUPERADMIN: APPOINT AN ORGANISATION ADMIN
      if (
        path === "/api/organization-admin-assignments" &&
        request.method === "POST"
      ) {
        const platformAuth = await requirePlatformSuperadmin();
        if (platformAuth.error) return platformAuth.error;

        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON request body." }, 400);
        }

        if (
          !body ||
          typeof body !== "object" ||
          Array.isArray(body) ||
          typeof body.organization_id !== "string" ||
          !hrUuidRegex.test(body.organization_id) ||
          typeof body.user_id !== "string" ||
          !hrUuidRegex.test(body.user_id) ||
          typeof body.reason !== "string" ||
          body.reason.trim().length < 1 ||
          body.reason.trim().length > 1000
        ) {
          return json({
            error: "Valid organization_id, user_id and reason (1-1000 characters) are required."
          }, 400);
        }

        const organizationId = body.organization_id;
        const targetUserId = body.user_id;
        const reason = body.reason.trim();
        const actorUserId = platformAuth.user.id;
        const actorAssignmentId = platformAuth.platformAuthority.id;

        // SECURITY DEFINER function validates authority, locks the relevant
        // records, creates the appointment and writes its audit record.
        const functionResults = await sql`
          SELECT public.create_organization_admin_assignment(
            ${actorUserId}::uuid,
            ${actorAssignmentId}::uuid,
            ${organizationId}::uuid,
            ${targetUserId}::uuid,
            ${reason}
          ) AS assignment_id
        `;

        const assignmentId = functionResults[0]?.assignment_id;

        if (!assignmentId) {
          return json({
            error: "Administrator appointment could not be created."
          }, 500);
        }

        // Read back through the existing secured assignment listing function.
        try {
          const assignmentRows = await sql`
            SELECT public.list_organization_admin_assignments_for_platform(
              ${actorUserId}::uuid,
              ${actorAssignmentId}::uuid,
              NULL::uuid
            ) AS assignments
          `;

          const assignments = assignmentRows[0]?.assignments;
          const assignment = Array.isArray(assignments)
            ? assignments.find(
                item => item.id === assignmentId
              )
            : null;

          if (!assignment) {
            return json({
              error: "Appointment was created but its details could not be retrieved.",
              created: true,
              audited: true
            }, 500);
          }

          return json({
            assignment,
            created: true,
            audited: true
          }, 201);

        } catch (error) {
          console.error(
            "Organization administrator appointment readback failed:",
            error?.code || "unknown"
          );

          return json({
            error: "Appointment was created but its details could not be retrieved.",
            created: true,
            audited: true
          }, 500);
        }
      }
      // PLATFORM SUPERADMIN: END AN ORGANISATION ADMIN APPOINTMENT
      if (
        orgAdminAssignmentEndMatch &&
        request.method === "PATCH"
      ) {
        const platformAuth = await requirePlatformSuperadmin();
        if (platformAuth.error) return platformAuth.error;

        const assignmentId = orgAdminAssignmentEndMatch[1];

        if (!hrUuidRegex.test(assignmentId)) {
          return json({ error: "Invalid assignment ID." }, 400);
        }

        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON request body." }, 400);
        }

        if (
          !body ||
          typeof body.reason !== "string" ||
          body.reason.trim().length < 1 ||
          body.reason.trim().length > 1000
        ) {
          return json({
            error: "A reason (1-1000 characters) is required."
          }, 400);
        }

        const reason = body.reason.trim();
        const actorUserId = platformAuth.user.id;

        try {
          const endResults = await sql`
            SELECT public.end_organization_admin_assignment(
              ${actorUserId}::uuid,
              ${platformAuth.platformAuthority.id}::uuid,
              ${assignmentId}::uuid,
              ${reason}
            ) AS assignment
          `;

          const assignment = endResults[0]?.assignment;

          if (!assignment) {
            return json({
              error: "Administrator appointment termination could not be confirmed."
            }, 500);
          }

          return json({
            assignment,
            ended: true,
            audited: true
          });

        } catch (error) {
          const code = error?.code;

          console.error(
            "Organization administrator appointment termination failed:",
            code || "unknown"
          );

          if (code === "42501") {
            return json({
              error: "Active platform superadmin authority required."
            }, 403);
          }

          if (code === "P0002") {
            return json({
              error: "Active administrator assignment not found."
            }, 404);
          }

          if (code === "23514") {
            return json({
              error: "The organisation must retain at least one other active administrator."
            }, 409);
          }

          if (code === "55000") {
            return json({
              error: "This administrator appointment has already ended."
            }, 409);
          }

          if (code === "40001") {
            return json({
              error: "The appointment state changed during this operation. Please retry."
            }, 409);
          }

          if (code === "22023") {
            return json({
              error: "Invalid appointment termination reason."
            }, 400);
          }

          return json({
            error: "Unable to end the administrator appointment."
          }, 500);
        }
      }
      // USERS - GET
      // ============================================================

      if (path === "/api/users" && request.method === "GET") {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        const adminCheck = await sql`
          SELECT EXISTS (
            SELECT 1
            FROM public.organization_admin_assignments a
            JOIN public.users u
              ON u.id = a.user_id
             AND u.organization_id = a.organization_id
            WHERE a.organization_id = ${auth.organizationId}
              AND a.user_id = ${auth.user.id}
              AND a.ended_at IS NULL
              AND u.status = 'active'
          ) AS is_admin
        `;

        if (adminCheck[0]?.is_admin !== true) {
          return json(
            {
              error: "Only an active organisation administrator may view the organisation user directory."
            },
            403
          );
        }


        const rows = await sql`
          SELECT
            id,
            email,
            name,
            role,
            status,
            created_at
          FROM users
          WHERE organization_id = ${auth.organizationId}
          ORDER BY created_at DESC
        `;

        return json({ users: rows });
      }

      // ============================================================
      // USERS - POST
      // ============================================================

      if (path === "/api/users" && request.method === "POST") {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        return json(
          {
            error:
              "User creation is temporarily unavailable until the authorised organisation-admin workflow is implemented.",
          },
          403
        );

      }

      const userIdMatch = path.match(
        /^\/api\/users\/([^/]+)$/
      );

      // ============================================================
      // USERS - PUT
      // ============================================================

      // ============================================================
      // CAC: ORGANISATION USER ACCOUNT STATUS
      // ============================================================

      const userStatusMatch = path.match(
        /^\/api\/users\/([^/]+)\/status$/
      );

      if (userStatusMatch && request.method === "PATCH") {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        const targetUserId = userStatusMatch[1];

        if (!hrUuidRegex.test(targetUserId)) {
          return json({ error: "Invalid user ID" }, 400);
        }

        let body;

        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON request body" }, 400);
        }

        if (
          !body ||
          typeof body !== "object" ||
          Array.isArray(body) ||
          !["active", "inactive"].includes(body.status) ||
          typeof body.reason !== "string" ||
          body.reason.trim().length < 1 ||
          body.reason.trim().length > 1000
        ) {
          return json({
            error: "A valid status and a reason between 1 and 1000 characters are required."
          }, 400);
        }

        const requestedStatus = body.status;
        const reason = body.reason.trim();

        const [,, statusResults] = await sql.transaction([
          lockPlatformSuperadminAuthority(),
          sql`
            SELECT pg_advisory_xact_lock(
              hashtextextended(
                'fezher:organization-admin:' ||
                ${auth.organizationId}::text,
                0
              )
            )
          `,
          sql`
            WITH actor AS MATERIALIZED (
              SELECT u.id, a.id AS assignment_id
              FROM public.users u
              JOIN public.organization_admin_assignments a
                ON a.organization_id = u.organization_id
               AND a.user_id = u.id
               AND a.ended_at IS NULL
              WHERE u.id = ${auth.user.id}
                AND u.organization_id = ${auth.organizationId}
                AND u.status = 'active'
            ),
            target AS MATERIALIZED (
              SELECT
                u.id,
                u.status,
                EXISTS (
                  SELECT 1
                  FROM public.platform_superadmin_assignments p
                  WHERE p.user_id = u.id
                    AND p.ended_at IS NULL
                ) AS has_active_platform_authority
              FROM public.users u
              CROSS JOIN actor
              WHERE u.id = ${targetUserId}::uuid
                AND u.organization_id = ${auth.organizationId}
              FOR UPDATE
            ),
            remaining_admins AS MATERIALIZED (
              SELECT COUNT(*)::integer AS admin_count
              FROM public.organization_admin_assignments a
              JOIN public.users u
                ON u.id = a.user_id
               AND u.organization_id = a.organization_id
              WHERE a.organization_id = ${auth.organizationId}
                AND a.ended_at IS NULL
                AND u.status = 'active'
                AND u.id <> ${targetUserId}::uuid
            ),
            decision AS MATERIALIZED (
              SELECT
                t.id,
                t.status,
                t.has_active_platform_authority,
                (
                  ${requestedStatus} = 'inactive'
                  AND t.status = 'active'
                  AND EXISTS (
                    SELECT 1
                    FROM public.organization_admin_assignments a
                    WHERE a.organization_id = ${auth.organizationId}
                      AND a.user_id = t.id
                      AND a.ended_at IS NULL
                  )
                  AND (SELECT admin_count FROM remaining_admins) = 0
                ) AS last_admin_blocked
              FROM target t
            ),
            updated AS (
              UPDATE public.users u
              SET status = ${requestedStatus}
              FROM decision d
              WHERE u.id = d.id
                AND u.organization_id = ${auth.organizationId}
                AND u.status IS DISTINCT FROM ${requestedStatus}
                AND d.last_admin_blocked = FALSE
                AND d.has_active_platform_authority = FALSE
              RETURNING
                u.id,
                u.email,
                u.name,
                u.role,
                u.status,
                u.created_at,
                d.status AS previous_status
            ),
            audit AS (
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
              SELECT
                ${auth.organizationId},
                ${auth.user.id},
                actor.assignment_id,
                'organization',
                CASE
                  WHEN u.status = 'inactive' THEN 'user.deactivated'
                  ELSE 'user.reactivated'
                END,
                u.id,
                jsonb_build_object('status', u.previous_status),
                jsonb_build_object('status', u.status),
                ${reason}
              FROM updated u
              CROSS JOIN actor
              RETURNING id
            )
            SELECT
              EXISTS (SELECT 1 FROM actor) AS authorized,
              EXISTS (SELECT 1 FROM target) AS target_found,
              COALESCE(
                (SELECT last_admin_blocked FROM decision),
                FALSE
              ) AS last_admin_blocked,
              COALESCE(
                (SELECT has_active_platform_authority FROM decision),
                FALSE
              ) AS platform_authority_blocked,
              EXISTS (SELECT 1 FROM updated) AS changed,
              EXISTS (SELECT 1 FROM audit) AS audited,
              COALESCE(
                (
                  SELECT jsonb_build_object(
                    'id', u.id,
                    'email', u.email,
                    'name', u.name,
                    'role', u.role,
                    'status', u.status,
                    'created_at', u.created_at
                  )
                  FROM updated u
                ),
                (
                  SELECT jsonb_build_object(
                    'id', t.id,
                    'status', t.status
                  )
                  FROM target t
                )
              ) AS user
          `
        ]);

        const outcome = statusResults[0];

        if (!outcome?.authorized) {
          return json({
            error: "Only an active organisation administrator may change account status."
          }, 403);
        }

        if (!outcome.target_found) {
          return json({ error: "User not found" }, 404);
        }

        if (outcome.platform_authority_blocked) {
          return json({
            error: "Platform superadmin accounts must be managed through the platform-authorized workflow."
          }, 403);
        }

        if (outcome.last_admin_blocked) {
          return json({
            error: "The organisation must retain at least one other active administrator."
          }, 409);
        }

        return json({
          user: outcome.user,
          changed: outcome.changed,
          audited: outcome.audited
        });
      }
      if (userIdMatch && request.method === "PUT") {
        const auth = await requireAuth();

        if (auth.error) return auth.error;


        // CAC: only an active appointed organisation administrator
        // may edit organisation user profiles.
        const adminCheck = await sql`
          SELECT EXISTS (
            SELECT 1
            FROM public.organization_admin_assignments a
            JOIN public.users u
              ON u.id = a.user_id
             AND u.organization_id = a.organization_id
            WHERE a.organization_id = ${auth.organizationId}
              AND a.user_id = ${auth.user.id}
              AND a.ended_at IS NULL
              AND u.status = 'active'
          ) AS is_admin
        `;

        if (adminCheck[0]?.is_admin !== true) {
          return json({
            error: "Only an active organisation administrator may edit organisation user profiles."
          }, 403);
        }
        const id = userIdMatch[1];
        const body = await request.json();

        // CAC: legacy role and account status must never be changed
        // through the generic user profile endpoint.
        if (
          Object.prototype.hasOwnProperty.call(body, "role") ||
          Object.prototype.hasOwnProperty.call(body, "status")
        ) {
          return json({
            error:
              "Role and account-status changes must use the Central Access Control workflow."
          }, 403);
        }

        if (
          body.name !== undefined &&
          (typeof body.name !== "string" ||
           body.name.trim().length < 1 ||
           body.name.trim().length > 150)
        ) {
          return json({ error: "Invalid user name" }, 400);
        }

        const result = await sql`
          UPDATE users
          SET name = COALESCE(${body.name?.trim() ?? null}, name)
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
          RETURNING
            id,
            email,
            name,
            role,
            status,
            created_at
        `;

        if (result.length === 0) {
          return json({ error: "User not found" }, 404);
        }

        return json({ user: result[0] });
      }

      // ============================================================
      // USERS - DELETE
      // ============================================================

      if (userIdMatch && request.method === "DELETE") {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        // CAC: user records are retained for audit and historical
        // relationships. Account deactivation is a separate workflow.
        return json({
          error:
            "User records cannot be deleted. Use the authorised account-deactivation workflow."
        }, 405);
      }

      // ============================================================
      // ATTENDANCE GROUPS - ROUTE MATCHING
      // ============================================================
      // ============================================================

      const attendanceGroupIdMatch = path.match(
        /^\/api\/attendance-groups\/([^/]+)$/
      );

      const attendanceGroupUuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

      const allowedAttendanceGroupTypes = [
        "Department",
        "Class",
        "Team",
        "Section",
        "Other"
      ];

      // ============================================================
      // ============================================================
      // HR DEPARTMENTS - GET ALL
      // ============================================================

      if (
        path === "/api/departments" &&
        request.method === "GET"
      ) {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        const activeParam = url.searchParams.get("is_active");

        if (
          activeParam !== null &&
          activeParam !== "true" &&
          activeParam !== "false"
        ) {
          return json({ error: "Invalid is_active filter" }, 400);
        }

        const activeFilter =
          activeParam === null ? null : activeParam === "true";

        const rows = await sql`
          SELECT *
          FROM departments
          WHERE organization_id = ${auth.organizationId}
            AND (
              ${activeFilter}::boolean IS NULL
              OR is_active = ${activeFilter}
            )
          ORDER BY name ASC
        `;

        return json(rows);
      }

      // ============================================================
      // HR DEPARTMENTS - CREATE
      // ============================================================

      if (
        path === "/api/departments" &&
        request.method === "POST"
      ) {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        let body;

        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON request body" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "Invalid request body" }, 400);
        }

        const name =
          typeof body.name === "string"
            ? body.name.trim()
            : "";

        const description =
          typeof body.description === "string"
            ? body.description.trim()
            : null;

        if (!name) {
          return json({ error: "Department name is required" }, 400);
        }

        if (
          body.description !== undefined &&
          body.description !== null &&
          typeof body.description !== "string"
        ) {
          return json({ error: "Invalid description" }, 400);
        }

        try {
          const result = await sql`
            WITH platform_authority_lock AS MATERIALIZED (
              SELECT pg_advisory_xact_lock(
                hashtextextended(
                  'fezher:platform-superadmin-authority',
                  0
                )
              )
            ),
            organisation_authority_lock AS MATERIALIZED (
              SELECT pg_advisory_xact_lock(
                hashtextextended(
                  'fezher:organization-admin:' ||
                  ${auth.organizationId}::text,
                  0
                )
              )
              FROM platform_authority_lock
            ),
            actor_authority AS MATERIALIZED (
              SELECT (
                (
                  SELECT COALESCE(
                    bool_and(
                      public.organization_admin_delegation_action_is_effective(
                        ${auth.organizationId}::uuid,
                        ${auth.user.id}::uuid,
                        required.action_key
                      )
                    ),
                    FALSE
                  )
                  FROM (
                    VALUES ('departments.create'::varchar(120))
                  ) AS required(action_key)
                )
              ) AS allowed
              FROM organisation_authority_lock
            ),
            inserted AS (
              INSERT INTO departments (
                organization_id,
                name,
                description
              )
              SELECT
                ${auth.organizationId},
                ${name},
                ${description || null}
              WHERE (SELECT allowed FROM actor_authority)
              RETURNING *
            )
            SELECT actor_authority.allowed, inserted.*
            FROM actor_authority
            LEFT JOIN inserted ON TRUE
          `;

          if (!result[0]?.allowed) {
            return json({
              error: "You are not authorised to create departments"
            }, 403);
          }

          const { allowed, ...department } = result[0];

          await broadcastRealtime(auth.organizationId, {
            resource: "departments",
            action: "created",
            recordId: String(department.id)
          });

          return json(department, 201);
        } catch (error) {
          if (error?.code === "23505") {
            return json({
              error: "A department with this name already exists"
            }, 409);
          }

          throw error;
        }
      }
      // ============================================================
      // HR DEPARTMENTS - UPDATE
      // ============================================================

      if (
        departmentIdMatch &&
        request.method === "PUT"
      ) {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        const id = departmentIdMatch[1];

        if (!hrUuidRegex.test(id)) {
          return json({ error: "Invalid department ID" }, 400);
        }

        let body;

        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON request body" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "Invalid request body" }, 400);
        }

        const allowedFields = ["name", "description", "is_active"];

        if (Object.keys(body).some((key) => !allowedFields.includes(key))) {
          return json({ error: "Invalid department field supplied" }, 400);
        }

        const hasName = Object.hasOwn(body, "name");
        const hasDescription = Object.hasOwn(body, "description");
        const hasIsActive = Object.hasOwn(body, "is_active");

        if (!hasName && !hasDescription && !hasIsActive) {
          return json({
            error: "No department fields supplied for update"
          }, 400);
        }

        if (
          hasName &&
          (typeof body.name !== "string" || !body.name.trim())
        ) {
          return json({ error: "Department name cannot be empty" }, 400);
        }

        if (
          hasDescription &&
          body.description !== null &&
          typeof body.description !== "string"
        ) {
          return json({ error: "Invalid description" }, 400);
        }

        if (hasIsActive && typeof body.is_active !== "boolean") {
          return json({ error: "is_active must be a boolean" }, 400);
        }

        const nameValue = hasName ? body.name.trim() : null;

        const descriptionValue = hasDescription
          ? (typeof body.description === "string"
              ? body.description.trim()
              : null)
          : null;

        const isActiveValue = hasIsActive ? body.is_active : null;

        const requiredActions = [];

        if (
          hasName ||
          hasDescription ||
          (hasIsActive && body.is_active === true)
        ) {
          requiredActions.push("departments.update");
        }

        if (hasIsActive && body.is_active === false) {
          requiredActions.push("departments.deactivate");
        }

        try {
          const result = await sql`
            WITH platform_authority_lock AS MATERIALIZED (
              SELECT pg_advisory_xact_lock(
                hashtextextended(
                  'fezher:platform-superadmin-authority',
                  0
                )
              )
            ),
            organisation_authority_lock AS MATERIALIZED (
              SELECT pg_advisory_xact_lock(
                hashtextextended(
                  'fezher:organization-admin:' ||
                  ${auth.organizationId}::text,
                  0
                )
              )
              FROM platform_authority_lock
            ),
            actor_authority AS MATERIALIZED (
              SELECT (
                (
                  SELECT COALESCE(
                    bool_and(
                      public.organization_admin_delegation_action_is_effective(
                        ${auth.organizationId}::uuid,
                        ${auth.user.id}::uuid,
                        required.action_key
                      )
                    ),
                    FALSE
                  )
                  FROM (
                    VALUES
                      (
                        'departments.update'::varchar(120),
                        ${requiredActions.includes("departments.update")}
                      ),
                      (
                        'departments.deactivate'::varchar(120),
                        ${requiredActions.includes("departments.deactivate")}
                      )
                  ) AS required(action_key, is_required)
                  WHERE required.is_required
                )
              ) AS allowed
              FROM organisation_authority_lock
            ),
            updated AS (
              UPDATE departments
              SET
                name = CASE
                  WHEN ${hasName} THEN ${nameValue}
                  ELSE name
                END,
                description = CASE
                  WHEN ${hasDescription} THEN ${descriptionValue}
                  ELSE description
                END,
                is_active = CASE
                  WHEN ${hasIsActive} THEN ${isActiveValue}
                  ELSE is_active
                END,
                updated_at = NOW()
              FROM actor_authority
              WHERE departments.id = ${id}
                AND departments.organization_id = ${auth.organizationId}
                AND actor_authority.allowed
              RETURNING departments.*
            )
            SELECT actor_authority.allowed, updated.*
            FROM actor_authority
            LEFT JOIN updated ON TRUE
          `;

          if (!result[0]?.allowed) {
            return json({
              error: "You are not authorised to update or deactivate this department"
            }, 403);
          }

          if (!result[0]?.id) {
            return json({ error: "Department not found" }, 404);
          }

          const { allowed, ...department } = result[0];

          await broadcastRealtime(auth.organizationId, {
            resource: "departments",
            action: "updated",
            recordId: String(id)
          });

          return json(department);
        } catch (error) {
          if (error?.code === "23505") {
            return json({
              error: "A department with this name already exists"
            }, 409);
          }

          throw error;
        }
      }

      // ============================================================
      // HR POSITIONS - GET ALL
      // ============================================================

      if (
        path === "/api/positions" &&
        request.method === "GET"
      ) {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        const activeParam = url.searchParams.get("is_active");

        if (
          activeParam !== null &&
          activeParam !== "true" &&
          activeParam !== "false"
        ) {
          return json({ error: "Invalid is_active filter" }, 400);
        }

        const activeFilter =
          activeParam === null ? null : activeParam === "true";

        const rows = await sql`
          SELECT
            p.*,
            d.name AS department_name
          FROM positions p
          LEFT JOIN departments d
            ON d.id = p.department_id
           AND d.organization_id = p.organization_id
          WHERE p.organization_id = ${auth.organizationId}
            AND (
              ${activeFilter}::boolean IS NULL
              OR p.is_active = ${activeFilter}
            )
          ORDER BY
            d.name ASC NULLS FIRST,
            p.title ASC
        `;

        return json(rows);
      }

      // ============================================================
      // HR POSITIONS - CREATE
      // ============================================================

      if (
        path === "/api/positions" &&
        request.method === "POST"
      ) {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        let body;

        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON request body" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "Invalid request body" }, 400);
        }

        const allowedFields = ["title", "description", "department_id"];

        if (Object.keys(body).some((key) => !allowedFields.includes(key))) {
          return json({ error: "Invalid position field supplied" }, 400);
        }

        const title =
          typeof body.title === "string"
            ? body.title.trim()
            : "";

        if (!title) {
          return json({ error: "Position title is required" }, 400);
        }

        if (
          body.description !== undefined &&
          body.description !== null &&
          typeof body.description !== "string"
        ) {
          return json({ error: "Invalid description" }, 400);
        }

        const description =
          typeof body.description === "string"
            ? body.description.trim()
            : null;

        const departmentId = body.department_id ?? null;

        if (
          departmentId !== null &&
          (typeof departmentId !== "string" ||
            !hrUuidRegex.test(departmentId))
        ) {
          return json({ error: "Invalid department ID" }, 400);
        }

        try {
          const result = await sql`
            WITH platform_authority_lock AS MATERIALIZED (
              SELECT pg_advisory_xact_lock(
                hashtextextended(
                  'fezher:platform-superadmin-authority',
                  0
                )
              )
            ),
            organisation_authority_lock AS MATERIALIZED (
              SELECT pg_advisory_xact_lock(
                hashtextextended(
                  'fezher:organization-admin:' ||
                  ${auth.organizationId}::text,
                  0
                )
              )
              FROM platform_authority_lock
            ),
            actor_authority AS MATERIALIZED (
              SELECT (
                (
                  SELECT COALESCE(
                    bool_and(
                      public.organization_admin_delegation_action_is_effective(
                        ${auth.organizationId}::uuid,
                        ${auth.user.id}::uuid,
                        required.action_key
                      )
                    ),
                    FALSE
                  )
                  FROM (
                    VALUES ('positions.create'::varchar(120))
                  ) AS required(action_key)
                )
              ) AS allowed
              FROM organisation_authority_lock
            ),
            department_check AS MATERIALIZED (
              SELECT (
                ${departmentId}::uuid IS NULL
                OR EXISTS (
                  SELECT 1
                  FROM public.departments d
                  WHERE d.id = ${departmentId}::uuid
                    AND d.organization_id = ${auth.organizationId}
                    AND d.is_active = TRUE
                )
              ) AS valid
              FROM organisation_authority_lock
            ),
            inserted AS (
              INSERT INTO positions (
                organization_id,
                department_id,
                title,
                description
              )
              SELECT
                ${auth.organizationId},
                ${departmentId},
                ${title},
                ${description}
              FROM actor_authority
              CROSS JOIN department_check
              WHERE actor_authority.allowed
                AND department_check.valid
              RETURNING *
            )
            SELECT
              actor_authority.allowed,
              department_check.valid AS department_valid,
              inserted.*
            FROM actor_authority
            CROSS JOIN department_check
            LEFT JOIN inserted ON TRUE
          `;

          if (!result[0]?.allowed) {
            return json({
              error: "You are not authorised to create positions"
            }, 403);
          }

          if (!result[0]?.department_valid) {
            return json({
              error: "Department not found or inactive"
            }, 400);
          }

          const {
            allowed,
            department_valid,
            ...position
          } = result[0];

          await broadcastRealtime(auth.organizationId, {
            resource: "positions",
            action: "created",
            recordId: String(position.id)
          });

          return json(position, 201);
        } catch (error) {
          if (error?.code === "23505") {
            return json({
              error: "A position with this title already exists in this department"
            }, 409);
          }

          throw error;
        }
      }

      // ============================================================
      // HR POSITIONS - UPDATE
      // ============================================================

      if (
        positionIdMatch &&
        request.method === "PUT"
      ) {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        const id = positionIdMatch[1];

        if (!hrUuidRegex.test(id)) {
          return json({ error: "Invalid position ID" }, 400);
        }

        let body;

        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON request body" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "Invalid request body" }, 400);
        }

        const allowedFields = [
          "title",
          "description",
          "department_id",
          "is_active"
        ];

        if (Object.keys(body).some((key) => !allowedFields.includes(key))) {
          return json({ error: "Invalid position field supplied" }, 400);
        }

        const hasTitle = Object.hasOwn(body, "title");
        const hasDescription = Object.hasOwn(body, "description");
        const hasDepartment = Object.hasOwn(body, "department_id");
        const hasIsActive = Object.hasOwn(body, "is_active");

        if (!hasTitle && !hasDescription && !hasDepartment && !hasIsActive) {
          return json({
            error: "No position fields supplied for update"
          }, 400);
        }

        if (
          hasTitle &&
          (typeof body.title !== "string" || !body.title.trim())
        ) {
          return json({ error: "Position title cannot be empty" }, 400);
        }

        if (
          hasDescription &&
          body.description !== null &&
          typeof body.description !== "string"
        ) {
          return json({ error: "Invalid description" }, 400);
        }

        if (hasIsActive && typeof body.is_active !== "boolean") {
          return json({ error: "is_active must be a boolean" }, 400);
        }

        const titleValue = hasTitle ? body.title.trim() : null;

        const descriptionValue = hasDescription
          ? (typeof body.description === "string"
              ? body.description.trim()
              : null)
          : null;

        let departmentIdValue = null;

        if (hasDepartment) {
          departmentIdValue = body.department_id;

          if (
            departmentIdValue !== null &&
            (typeof departmentIdValue !== "string" ||
              !hrUuidRegex.test(departmentIdValue))
          ) {
            return json({ error: "Invalid department ID" }, 400);
          }
        }

        const isActiveValue = hasIsActive ? body.is_active : null;

        const requiresPositionUpdate =
          hasTitle ||
          hasDescription ||
          hasDepartment ||
          (hasIsActive && body.is_active === true);

        const requiresPositionDeactivate =
          hasIsActive && body.is_active === false;

        try {
          const result = await sql`
            WITH platform_authority_lock AS MATERIALIZED (
              SELECT pg_advisory_xact_lock(
                hashtextextended(
                  'fezher:platform-superadmin-authority',
                  0
                )
              )
            ),
            organisation_authority_lock AS MATERIALIZED (
              SELECT pg_advisory_xact_lock(
                hashtextextended(
                  'fezher:organization-admin:' ||
                  ${auth.organizationId}::text,
                  0
                )
              )
              FROM platform_authority_lock
            ),
            actor_authority AS MATERIALIZED (
              SELECT (
                (
                  SELECT COALESCE(
                    bool_and(
                      public.organization_admin_delegation_action_is_effective(
                        ${auth.organizationId}::uuid,
                        ${auth.user.id}::uuid,
                        required.action_key
                      )
                    ),
                    FALSE
                  )
                  FROM (
                    VALUES
                      (
                        'positions.update'::varchar(120),
                        ${requiresPositionUpdate}::boolean
                      ),
                      (
                        'positions.deactivate'::varchar(120),
                        ${requiresPositionDeactivate}::boolean
                      )
                  ) AS required(action_key, is_required)
                  WHERE required.is_required
                )
              ) AS allowed
              FROM organisation_authority_lock
            ),
            department_check AS MATERIALIZED (
              SELECT (
                ${departmentIdValue}::uuid IS NULL
                OR EXISTS (
                  SELECT 1
                  FROM public.departments d
                  WHERE d.id = ${departmentIdValue}::uuid
                    AND d.organization_id = ${auth.organizationId}
                    AND d.is_active = TRUE
                )
              ) AS valid
              FROM organisation_authority_lock
            ),
            updated AS (
              UPDATE positions AS p
              SET
                title = CASE
                  WHEN ${hasTitle} THEN ${titleValue}
                  ELSE p.title
                END,
                description = CASE
                  WHEN ${hasDescription} THEN ${descriptionValue}
                  ELSE p.description
                END,
                department_id = CASE
                  WHEN ${hasDepartment} THEN ${departmentIdValue}::uuid
                  ELSE p.department_id
                END,
                is_active = CASE
                  WHEN ${hasIsActive} THEN ${isActiveValue}
                  ELSE p.is_active
                END,
                updated_at = NOW()
              FROM actor_authority
              CROSS JOIN department_check
              WHERE actor_authority.allowed
                AND department_check.valid
                AND p.id = ${id}
                AND p.organization_id = ${auth.organizationId}
              RETURNING p.*
            )
            SELECT
              actor_authority.allowed,
              department_check.valid AS department_valid,
              updated.*
            FROM actor_authority
            CROSS JOIN department_check
            LEFT JOIN updated ON TRUE
          `;

          if (!result[0]?.allowed) {
            return json({
              error: "You are not authorised to update or deactivate this position"
            }, 403);
          }

          if (!result[0]?.department_valid) {
            return json({
              error: "Department not found or inactive"
            }, 400);
          }

          if (!result[0]?.id) {
            return json({ error: "Position not found" }, 404);
          }

          const {
            allowed,
            department_valid,
            ...position
          } = result[0];

          await broadcastRealtime(auth.organizationId, {
            resource: "positions",
            action: "updated",
            recordId: String(id)
          });

          return json(position);
        } catch (error) {
          if (error?.code === "23505") {
            return json({
              error: "A position with this title already exists in this department"
            }, 409);
          }

          throw error;
        }
      }

      // ============================================================
      // HR EMPLOYEES - GET ALL
      // ============================================================

      if (
        path === "/api/employees" &&
        request.method === "GET"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        const employmentStatus =
          url.searchParams.get("employment_status");
        const departmentId =
          url.searchParams.get("department_id");
        const personId =
          url.searchParams.get("person_id");

        const allowedEmploymentStatuses = [
          "Active",
          "On Leave",
          "Suspended",
          "Terminated",
          "Resigned"
        ];

        if (
          employmentStatus &&
          !allowedEmploymentStatuses.includes(employmentStatus)
        ) {
          return json({ error: "Invalid employment status" }, 400);
        }

        if (
          departmentId &&
          !hrUuidRegex.test(departmentId)
        ) {
          return json({ error: "Invalid department ID" }, 400);
        }

        if (
          personId &&
          !hrUuidRegex.test(personId)
        ) {
          return json({ error: "Invalid person ID" }, 400);
        }

        const rows = await sql`
          SELECT
            e.*,
            p.entity_kind,
            p.organization_name,
            p.first_name,
            p.last_name,
            p.email AS person_email,
            p.phone AS person_phone,
            p.status AS person_status,
            d.name AS department_name,
            pos.title AS position_title
          FROM employees e
          INNER JOIN people p
            ON p.id = e.person_id
           AND p.organization_id = e.organization_id
           AND p.entity_kind = 'Individual'
          LEFT JOIN departments d
            ON d.id = e.department_id
           AND d.organization_id = e.organization_id
          LEFT JOIN positions pos
            ON pos.id = e.position_id
           AND pos.organization_id = e.organization_id
          WHERE e.organization_id = ${auth.organizationId}
            AND (
              ${employmentStatus}::text IS NULL
              OR e.employment_status = ${employmentStatus}
            )
            AND (
              ${departmentId}::uuid IS NULL
              OR e.department_id = ${departmentId}::uuid
            )
            AND (
              ${personId}::uuid IS NULL
              OR e.person_id = ${personId}::uuid
            )
          ORDER BY
            p.last_name ASC NULLS LAST,
            p.first_name ASC NULLS LAST,
            e.employee_no ASC
        `;

        return json(rows);
      }
      // ============================================================
      // HR EMPLOYEES - CREATE
      // ============================================================

      if (
        path === "/api/employees" &&
        request.method === "POST"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        let body;

        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON body" }, 400);
        }

        if (
          !body ||
          typeof body !== "object" ||
          Array.isArray(body)
        ) {
          return json({ error: "Request body must be an object" }, 400);
        }

        const allowedFields = [
          "person_id",
          "employee_no",
          "department_id",
          "position_id",
          "employment_type",
          "employment_status",
          "employment_date",
          "termination_date",
          "salary_amount",
          "salary_currency",
          "pay_frequency",
          "notes"
        ];

        const unknownFields = Object.keys(body).filter(
          key => !allowedFields.includes(key)
        );

        if (unknownFields.length > 0) {
          return json({
            error: "Unknown fields",
            fields: unknownFields
          }, 400);
        }

        const personId = body.person_id;
        const employeeNo =
          typeof body.employee_no === "string"
            ? body.employee_no.trim()
            : "";

        const departmentId = body.department_id ?? null;
        const positionId = body.position_id ?? null;

        const employmentType =
          body.employment_type ?? "Permanent";

        const employmentStatus =
          body.employment_status ?? "Active";

        const employmentDate = body.employment_date;
        const terminationDate = body.termination_date ?? null;

        const payFrequency =
          body.pay_frequency ?? "Monthly";

        const salaryAmount = body.salary_amount ?? null;
        const salaryCurrency = body.salary_currency ?? null;
        const notes = body.notes ?? null;

        const allowedEmploymentTypes = [
          "Permanent",
          "Contract",
          "Temporary",
          "Part-time",
          "Casual",
          "Intern",
          "Probation"
        ];

        const allowedEmploymentStatuses = [
          "Active",
          "On Leave",
          "Suspended",
          "Terminated",
          "Resigned"
        ];

        const allowedPayFrequencies = [
          "Hourly",
          "Weekly",
          "Biweekly",
          "Monthly",
          "Annual"
        ];

        const isValidDate = value => {
          if (
            typeof value !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(value)
          ) {
            return false;
          }

          const [year, month, day] = value.split("-").map(Number);
          const date = new Date(Date.UTC(year, month - 1, day));

          return (
            date.getUTCFullYear() === year &&
            date.getUTCMonth() === month - 1 &&
            date.getUTCDate() === day
          );
        };

        if (
          typeof personId !== "string" ||
          !hrUuidRegex.test(personId)
        ) {
          return json({ error: "A valid person_id is required" }, 400);
        }

        if (!employeeNo) {
          return json({ error: "Employee number is required" }, 400);
        }

        if (employeeNo.length > 100) {
          return json({ error: "Employee number is too long" }, 400);
        }

        if (
          !allowedEmploymentTypes.includes(employmentType)
        ) {
          return json({ error: "Invalid employment type" }, 400);
        }

        if (
          !allowedEmploymentStatuses.includes(employmentStatus)
        ) {
          return json({ error: "Invalid employment status" }, 400);
        }

        if (!allowedPayFrequencies.includes(payFrequency)) {
          return json({ error: "Invalid pay frequency" }, 400);
        }

        if (!isValidDate(employmentDate)) {
          return json({
            error: "A valid employment_date in YYYY-MM-DD format is required"
          }, 400);
        }

        if (
          terminationDate !== null &&
          !isValidDate(terminationDate)
        ) {
          return json({
            error: "termination_date must be a valid YYYY-MM-DD date or null"
          }, 400);
        }

        if (
          ["Terminated", "Resigned"].includes(employmentStatus) &&
          terminationDate === null
        ) {
          return json({
            error: "Termination date is required for terminated or resigned employees"
          }, 400);
        }

        if (
          !["Terminated", "Resigned"].includes(employmentStatus) &&
          terminationDate !== null
        ) {
          return json({
            error: "Termination date is not allowed for this employment status"
          }, 400);
        }

        if (
          terminationDate !== null &&
          terminationDate < employmentDate
        ) {
          return json({
            error: "Termination date cannot be before employment date"
          }, 400);
        }

        if (
          departmentId !== null &&
          (
            typeof departmentId !== "string" ||
            !hrUuidRegex.test(departmentId)
          )
        ) {
          return json({ error: "Invalid department ID" }, 400);
        }

        if (
          positionId !== null &&
          (
            typeof positionId !== "string" ||
            !hrUuidRegex.test(positionId)
          )
        ) {
          return json({ error: "Invalid position ID" }, 400);
        }

        if (
          salaryAmount !== null &&
          (
            !["number", "string"].includes(typeof salaryAmount) ||
            !/^\d+(\.\d{1,2})?$/.test(String(salaryAmount)) ||
            !Number.isFinite(Number(salaryAmount))
          )
        ) {
          return json({
            error: "Salary amount must be a non-negative number with at most two decimal places"
          }, 400);
        }

        if (
          (salaryAmount === null) !== (salaryCurrency === null)
        ) {
          return json({
            error: "Salary amount and salary currency must be supplied together"
          }, 400);
        }

        if (
          salaryCurrency !== null &&
          (
            typeof salaryCurrency !== "string" ||
            !/^[A-Z]{3}$/.test(salaryCurrency)
          )
        ) {
          return json({
            error: "Salary currency must be a three-letter uppercase currency code"
          }, 400);
        }

        if (
          notes !== null &&
          typeof notes !== "string"
        ) {
          return json({ error: "Notes must be text or null" }, 400);
        }

        try {
          // The person must be an active Individual in this organisation.
          const peopleRows = await sql`
            SELECT id, status, entity_kind
            FROM people
            WHERE id = ${personId}::uuid
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (peopleRows.length === 0) {
            return json({
              error: "Person not found in this organisation"
            }, 404);
          }

          if (peopleRows[0].entity_kind !== "Individual") {
            return json({
              error: "Only Individual People records can be employees"
            }, 400);
          }

          if (peopleRows[0].status !== "Active") {
            return json({
              error: "Inactive People records cannot be employed"
            }, 400);
          }

          // An assigned department must be active and organisation-owned.
          if (departmentId !== null) {
            const departmentRows = await sql`
              SELECT id
              FROM departments
              WHERE id = ${departmentId}::uuid
                AND organization_id = ${auth.organizationId}
                AND is_active = TRUE
              LIMIT 1
            `;

            if (departmentRows.length === 0) {
              return json({
                error: "Active department not found in this organisation"
              }, 400);
            }
          }

          // A position must be active and belong to the selected department.
          if (positionId !== null) {
            const positionRows = await sql`
              SELECT id, department_id
              FROM positions
              WHERE id = ${positionId}::uuid
                AND organization_id = ${auth.organizationId}
                AND is_active = TRUE
              LIMIT 1
            `;

            if (positionRows.length === 0) {
              return json({
                error: "Active position not found in this organisation"
              }, 400);
            }

            const positionDepartmentId =
              positionRows[0].department_id === null
                ? null
                : String(positionRows[0].department_id);

            const selectedDepartmentId =
              departmentId === null
                ? null
                : String(departmentId);

            if (positionDepartmentId !== selectedDepartmentId) {
              return json({
                error: "The selected position must belong to the selected department"
              }, 400);
            }
          }

          const insertedRows = await sql`
            INSERT INTO employees (
              organization_id,
              person_id,
              employee_no,
              department_id,
              position_id,
              employment_type,
              employment_status,
              employment_date,
              termination_date,
              salary_amount,
              salary_currency,
              pay_frequency,
              notes
            )
            VALUES (
              ${auth.organizationId},
              ${personId}::uuid,
              ${employeeNo},
              ${departmentId}::uuid,
              ${positionId}::uuid,
              ${employmentType},
              ${employmentStatus},
              ${employmentDate}::date,
              ${terminationDate}::date,
              ${salaryAmount}::numeric,
              ${salaryCurrency},
              ${payFrequency},
              ${notes}
            )
            RETURNING *
          `;

          await broadcastRealtime(auth.organizationId, {
            resource: "employees",
            action: "created",
            recordId: String(insertedRows[0].id)
          });

          return json(insertedRows[0], 201);

        } catch (error) {
          if (error.code === "23505") {
            return json({
              error: "Employee number already exists, or this person already has an active employment record in this organisation"
            }, 409);
          }

          if (error.code === "23503") {
            return json({
              error: "A referenced record could not be found in this organisation"
            }, 400);
          }

          throw error;
        }
      }
      // ATTENDANCE GROUPS - GET ALL
      // ============================================================

      if (
        path === "/api/attendance-groups" &&
        request.method === "GET"
      ) {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        const activeParam = url.searchParams.get("is_active");

        if (
          activeParam !== null &&
          activeParam !== "true" &&
          activeParam !== "false"
        ) {
          return json({ error: "Invalid is_active filter" }, 400);
        }

        const activeFilter =
          activeParam === null ? null : activeParam === "true";

        const rows = await sql`
          SELECT *
          FROM attendance_groups ag
          WHERE ag.organization_id = ${auth.organizationId}
            AND (
              ${activeFilter}::boolean IS NULL
              OR ag.is_active = ${activeFilter}
            )
          ORDER BY ag.name ASC
        `;

        return json(rows);
      }

      // ============================================================
      // ATTENDANCE GROUPS - GET ONE
      // ============================================================

      if (
        attendanceGroupIdMatch &&
        request.method === "GET"
      ) {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        const id = attendanceGroupIdMatch[1];

        if (!attendanceGroupUuidRegex.test(id)) {
          return json({ error: "Invalid group ID" }, 400);
        }

        const rows = await sql`
          SELECT *
          FROM attendance_groups
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (rows.length === 0) {
          return json({ error: "Group not found" }, 404);
        }

        return json(rows[0]);
      }

      // ============================================================
      // ATTENDANCE GROUPS - CREATE
      // ============================================================

      if (
        path === "/api/attendance-groups" &&
        request.method === "POST"
      ) {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        const body = await request.json();

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "Invalid request body" }, 400);
        }

        const name =
          typeof body.name === "string"
            ? body.name.trim()
            : "";

        const groupType = body.group_type || "Other";

        const description =
          typeof body.description === "string"
            ? body.description.trim()
            : null;

        if (!name) {
          return json({ error: "Group name is required" }, 400);
        }

        if (!allowedAttendanceGroupTypes.includes(groupType)) {
          return json({ error: "Invalid group type" }, 400);
        }

        if (
          body.description !== undefined &&
          body.description !== null &&
          typeof body.description !== "string"
        ) {
          return json({ error: "Invalid description" }, 400);
        }

        try {
          const result = await sql`
            INSERT INTO attendance_groups (
              organization_id,
              name,
              group_type,
              description
            )
            VALUES (
              ${auth.organizationId},
              ${name},
              ${groupType},
              ${description || null}
            )
            RETURNING *
          `;

          await broadcastRealtime(auth.organizationId, {
            resource: "attendance_groups",
            action: "created",
            recordId: String(result[0].id)
          });

          return json(result[0], 201);
        } catch (error) {
          if (error?.code === "23505") {
            return json({
              error: "An active group with this name already exists."
            }, 409);
          }

          throw error;
        }
      }

      // ============================================================
      // ATTENDANCE GROUPS - UPDATE
      // ============================================================

      if (
        attendanceGroupIdMatch &&
        request.method === "PUT"
      ) {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        const id = attendanceGroupIdMatch[1];

        if (!attendanceGroupUuidRegex.test(id)) {
          return json({ error: "Invalid group ID" }, 400);
        }

        const body = await request.json();

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "Invalid request body" }, 400);
        }

        if (
          Object.hasOwn(body, "name") &&
          (typeof body.name !== "string" || !body.name.trim())
        ) {
          return json({ error: "Group name cannot be empty" }, 400);
        }

        if (
          body.group_type !== undefined &&
          !allowedAttendanceGroupTypes.includes(body.group_type)
        ) {
          return json({ error: "Invalid group type" }, 400);
        }

        if (
          body.description !== undefined &&
          body.description !== null &&
          typeof body.description !== "string"
        ) {
          return json({ error: "Invalid description" }, 400);
        }

        try {
          const result = await sql`
            UPDATE attendance_groups
            SET
              name = CASE
                WHEN ${Object.hasOwn(body, "name")}
                THEN ${body.name?.trim() ?? null}
                ELSE name
              END,
              group_type = CASE
                WHEN ${Object.hasOwn(body, "group_type")}
                THEN ${body.group_type ?? null}
                ELSE group_type
              END,
              description = CASE
                WHEN ${Object.hasOwn(body, "description")}
                THEN ${body.description ?? null}
                ELSE description
              END,
              updated_at = NOW()
            WHERE id = ${id}
              AND organization_id = ${auth.organizationId}
            RETURNING *
          `;

          if (result.length === 0) {
            return json({ error: "Group not found" }, 404);
          }

          await broadcastRealtime(auth.organizationId, {
            resource: "attendance_groups",
            action: "updated",
            recordId: String(id)
          });

          return json(result[0]);
        } catch (error) {
          if (error?.code === "23505") {
            return json({
              error: "An active group with this name already exists."
            }, 409);
          }

          throw error;
        }
      }

      // ============================================================
      // ATTENDANCE GROUPS - SAFE DEACTIVATION
      // ============================================================

      if (
        attendanceGroupIdMatch &&
        request.method === "DELETE"
      ) {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        const id = attendanceGroupIdMatch[1];

        if (!attendanceGroupUuidRegex.test(id)) {
          return json({ error: "Invalid group ID" }, 400);
        }

        const result = await sql`
          UPDATE attendance_groups
          SET
            is_active = FALSE,
            updated_at = NOW()
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
          RETURNING id, name, is_active
        `;

        if (result.length === 0) {
          return json({ error: "Group not found" }, 404);
        }

        await broadcastRealtime(auth.organizationId, {
          resource: "attendance_groups",
          action: "deactivated",
          recordId: String(id)
        });

        return json({
          success: true,
          message: "Group deactivated. Historical attendance records preserved.",
          group: result[0]
        });
      }

// ============================================================
// ATTENDANCE GROUP MEMBERSHIPS - ROUTE MATCHING
// ============================================================

const membershipIdMatch = path.match(
  /^\/api\/attendance-group-memberships\/([^/]+)$/
);

const membershipUuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ============================================================
// ATTENDANCE GROUP MEMBERSHIPS - GET ALL / ROSTER / HISTORY
// ============================================================

if (
  path === "/api/attendance-group-memberships" &&
  request.method === "GET"
) {
  const auth = await requireAuth();

  if (auth.error) return auth.error;

  const groupId = url.searchParams.get("group_id");
  const personId = url.searchParams.get("person_id");
  const historyParam = url.searchParams.get("include_history");

  if (groupId && !membershipUuidRegex.test(groupId)) {
    return json({ error: "Invalid group ID" }, 400);
  }

  if (personId && !membershipUuidRegex.test(personId)) {
    return json({ error: "Invalid person ID" }, 400);
  }

  if (
    historyParam !== null &&
    historyParam !== "true" &&
    historyParam !== "false"
  ) {
    return json({ error: "Invalid include_history value" }, 400);
  }

  const includeHistory = historyParam === "true";

  const rows = await sql`
    SELECT
      m.id,
      m.organization_id,
      m.group_id,
      m.person_id,
      m.start_date,
      m.end_date,
      m.created_at,
      m.updated_at,
      p.first_name,
      p.last_name,
      p.reference_number,
      COALESCE((
        SELECT opt.display_name
        FROM people_person_types ppt
        INNER JOIN organization_person_types opt
          ON opt.id = ppt.person_type_id
         AND opt.organization_id = ppt.organization_id
        WHERE ppt.organization_id = p.organization_id
          AND ppt.person_id = p.id
          AND ppt.is_primary = TRUE
        LIMIT 1
      ), p.person_type) AS person_type,
      p.status AS person_status,
      g.name AS group_name,
      g.group_type,
      g.is_active AS group_is_active
    FROM attendance_group_memberships m
    INNER JOIN people p
      ON p.id = m.person_id
      AND p.organization_id = m.organization_id
    INNER JOIN attendance_groups g
      ON g.id = m.group_id
      AND g.organization_id = m.organization_id
    WHERE m.organization_id = ${auth.organizationId}
      AND (${groupId}::uuid IS NULL OR m.group_id = ${groupId}::uuid)
      AND p.entity_kind = 'Individual'
      AND (${personId}::uuid IS NULL OR m.person_id = ${personId}::uuid)
      AND (${includeHistory}::boolean = TRUE OR m.end_date IS NULL)
    ORDER BY p.first_name ASC, p.last_name ASC
  `;

  return json(rows);
}

// ============================================================
// ATTENDANCE GROUP MEMBERSHIPS - ASSIGN / TRANSFER PERSON
// ============================================================

if (
  path === "/api/attendance-group-memberships" &&
  request.method === "POST"
) {
  const auth = await requireAuth();

  if (auth.error) return auth.error;

  const body = await request.json();

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "Invalid request body" }, 400);
  }

  const personId = body.person_id;
  const groupId = body.group_id;
  const startDate = body.start_date ?? null;

  if (!membershipUuidRegex.test(personId || "")) {
    return json({ error: "Invalid person ID" }, 400);
  }

  if (!membershipUuidRegex.test(groupId || "")) {
    return json({ error: "Invalid group ID" }, 400);
  }

  if (
    startDate !== null &&
    (
      typeof startDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
      Number.isNaN(Date.parse(`${startDate}T00:00:00Z`)) ||
      new Date(`${startDate}T00:00:00Z`).toISOString().slice(0, 10) !== startDate
    )
  ) {
    return json({ error: "Invalid membership start date" }, 400);
  }

  const personRows = await sql`
    SELECT id, status, entity_kind
    FROM people
    WHERE id = ${personId}
      AND organization_id = ${auth.organizationId}
    LIMIT 1
  `;

  if (personRows.length === 0) {
    return json({ error: "Person not found" }, 404);
  }

  if (personRows[0].entity_kind !== "Individual") {
    return json({
      error: "Organizations cannot be assigned to attendance groups"
    }, 400);
  }

  if (personRows[0].status !== "Active") {
    return json({
      error: "Inactive people cannot be assigned to groups"
    }, 400);
  }

  const groupRows = await sql`
    SELECT id, is_active
    FROM attendance_groups
    WHERE id = ${groupId}
      AND organization_id = ${auth.organizationId}
    LIMIT 1
  `;

  if (groupRows.length === 0) {
    return json({ error: "Group not found" }, 404);
  }

  if (!groupRows[0].is_active) {
    return json({
      error: "Inactive groups cannot receive new memberships"
    }, 400);
  }

  const currentRows = await sql`
    SELECT id, group_id, start_date
    FROM attendance_group_memberships
    WHERE organization_id = ${auth.organizationId}
      AND person_id = ${personId}
      AND end_date IS NULL
    LIMIT 1
  `;

  if (currentRows.length > 0) {
    if (currentRows[0].group_id === groupId) {
      return json({
        error: "This person is already assigned to this group"
      }, 409);
    }

    const effectiveDateRows = await sql`
      SELECT COALESCE(${startDate}::date, CURRENT_DATE)::text
        AS effective_start_date
    `;

    const effectiveStartDate =
      String(effectiveDateRows[0].effective_start_date).slice(0, 10);

    const previousStartDate =
      String(currentRows[0].start_date).slice(0, 10);

    if (effectiveStartDate <= previousStartDate) {
      return json({
        error: "The new membership start date must be after the previous membership start date."
      }, 400);
    }
  }

  try {
    const result = await sql`
      WITH closed_membership AS (
        UPDATE attendance_group_memberships
        SET
          end_date = COALESCE(${startDate}::date, CURRENT_DATE) - 1,
          updated_at = NOW()
        WHERE organization_id = ${auth.organizationId}
          AND person_id = ${personId}
          AND end_date IS NULL
        RETURNING id
      ),
      inserted_membership AS (
        INSERT INTO attendance_group_memberships (
          organization_id,
          group_id,
          person_id,
          start_date
        )
        SELECT
          ${auth.organizationId},
          ${groupId},
          ${personId},
          COALESCE(${startDate}::date, CURRENT_DATE)
        FROM (SELECT COUNT(*) FROM closed_membership) AS previous_membership
        RETURNING *
      )
      SELECT * FROM inserted_membership
    `;

    await broadcastRealtime(auth.organizationId, {
      resource: "attendance_memberships",
      action: "created",
      recordId: String(result[0].id)
    });

    return json(result[0], 201);
  } catch (error) {
    if (error?.code === "23505") {
      return json({
        error: "This person already has an active group membership."
      }, 409);
    }

    throw error;
  }
}

// ============================================================
// ATTENDANCE GROUP MEMBERSHIPS - END MEMBERSHIP
// ============================================================

if (
  membershipIdMatch &&
  request.method === "DELETE"
) {
  const auth = await requireAuth();

  if (auth.error) return auth.error;

  const id = membershipIdMatch[1];

  if (!membershipUuidRegex.test(id)) {
    return json({ error: "Invalid membership ID" }, 400);
  }

  const result = await sql`
    UPDATE attendance_group_memberships
    SET
      end_date = GREATEST(CURRENT_DATE, start_date),
      updated_at = NOW()
    WHERE id = ${id}
      AND organization_id = ${auth.organizationId}
      AND end_date IS NULL
    RETURNING *
  `;

  if (result.length === 0) {
    return json({
      error: "Active membership not found"
    }, 404);
  }

  await broadcastRealtime(auth.organizationId, {
    resource: "attendance_memberships",
    action: "ended",
    recordId: String(id)
  });

  return json({
    success: true,
    message: "Membership ended. Historical membership preserved.",
    membership: result[0]
  });
}


// ============================================================
// DAILY ATTENDANCE - VALIDATION
// ============================================================

const attendanceUuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const attendanceDateRegex = /^\d{4}-\d{2}-\d{2}$/;

const allowedAttendanceStatuses = [
  "Present",
  "Absent",
  "Late",
  "Excused",
  "Leave",
  "Off Duty"
];

const isValidAttendanceDate = (value) => {
  if (
    typeof value !== "string" ||
    !attendanceDateRegex.test(value)
  ) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
};

// ============================================================
// DAILY ATTENDANCE - GET ROSTER
// GET /api/attendance/daily?date=YYYY-MM-DD&group_id=UUID
// ============================================================

if (
  path === "/api/attendance/daily" &&
  request.method === "GET"
) {
  const auth = await requireAuth();

  if (auth.error) return auth.error;

  const attendanceDate = url.searchParams.get("date");
  const groupId = url.searchParams.get("group_id");

  if (!isValidAttendanceDate(attendanceDate)) {
    return json({ error: "A valid attendance date is required" }, 400);
  }

  if (!attendanceUuidRegex.test(groupId || "")) {
    return json({ error: "A valid group ID is required" }, 400);
  }

  const groupRows = await sql`
    SELECT id, name, group_type, is_active
    FROM attendance_groups
    WHERE id = ${groupId}
      AND organization_id = ${auth.organizationId}
    LIMIT 1
  `;

  if (groupRows.length === 0) {
    return json({ error: "Group not found" }, 404);
  }

  if (!groupRows[0].is_active) {
    const dateRows = await sql`
      SELECT ${attendanceDate}::date < CURRENT_DATE AS is_historical
    `;

    if (!dateRows[0].is_historical) {
      return json({
        error: "A current or future roster cannot be opened for an inactive group"
      }, 400);
    }
  }

  const rows = await sql`
    SELECT
      p.id AS person_id,
      p.reference_number,
      p.first_name,
      p.last_name,
      COALESCE((
        SELECT opt.display_name
        FROM people_person_types ppt
        INNER JOIN organization_person_types opt
          ON opt.id = ppt.person_type_id
         AND opt.organization_id = ppt.organization_id
        WHERE ppt.organization_id = p.organization_id
          AND ppt.person_id = p.id
          AND ppt.is_primary = TRUE
        LIMIT 1
      ), p.person_type) AS person_type,
      p.status AS person_status,
      m.id AS membership_id,
      m.start_date,
      m.end_date,
      ar.id AS attendance_id,
      ar.status AS attendance_status,
      ar.time_in,
      ar.time_out,
      ar.notes
    FROM attendance_group_memberships m
    INNER JOIN people p
      ON p.id = m.person_id
      AND p.organization_id = m.organization_id
    LEFT JOIN attendance_records ar
      ON ar.organization_id = m.organization_id
      AND ar.person_id = m.person_id
      AND ar.group_id = m.group_id
      AND ar.attendance_date = ${attendanceDate}::date
    WHERE m.organization_id = ${auth.organizationId}
      AND p.entity_kind = 'Individual'
      AND m.group_id = ${groupId}
      AND (
        p.status = 'Active'
        OR ${attendanceDate}::date < CURRENT_DATE
      )
      AND m.start_date <= ${attendanceDate}::date
      AND (
        m.end_date IS NULL
        OR m.end_date >= ${attendanceDate}::date
      )
    ORDER BY p.first_name ASC, p.last_name ASC
  `;

  return json({
    success: true,
    attendance_date: attendanceDate,
    group: groupRows[0],
    total: rows.length,
    records: rows
  });
}

// ============================================================
// DAILY ATTENDANCE - SAVE / UPDATE ROSTER
// POST /api/attendance/daily
// ============================================================

if (
  path === "/api/attendance/daily" &&
  request.method === "POST"
) {
  const auth = await requireAuth();

  if (auth.error) return auth.error;

  const body = await request.json();

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "Invalid request body" }, 400);
  }

  const attendanceDate = body.attendance_date;
  const groupId = body.group_id;
  const records = body.records;

  if (!isValidAttendanceDate(attendanceDate)) {
    return json({ error: "A valid attendance date is required" }, 400);
  }

  if (!attendanceUuidRegex.test(groupId || "")) {
    return json({ error: "A valid group ID is required" }, 400);
  }

  if (
    !Array.isArray(records) ||
    records.length === 0 ||
    records.length > 500
  ) {
    return json({
      error: "Provide between 1 and 500 attendance records"
    }, 400);
  }

  const seenPersonIds = new Set();

  for (const record of records) {
    if (
      !record ||
      typeof record !== "object" ||
      Array.isArray(record)
    ) {
      return json({ error: "Invalid attendance record" }, 400);
    }

    if (!attendanceUuidRegex.test(record.person_id || "")) {
      return json({ error: "Invalid person ID in attendance records" }, 400);
    }

    if (seenPersonIds.has(record.person_id.toLowerCase())) {
      return json({
        error: "A person can only appear once in an attendance batch"
      }, 400);
    }

    seenPersonIds.add(record.person_id.toLowerCase());

    if (!allowedAttendanceStatuses.includes(record.status)) {
      return json({ error: "Invalid attendance status" }, 400);
    }

    for (const field of ["time_in", "time_out"]) {
      const value = record[field];

      if (
        value !== undefined &&
        value !== null &&
        (
          typeof value !== "string" ||
          Number.isNaN(Date.parse(value))
        )
      ) {
        return json({ error: `Invalid ${field} value` }, 400);
      }
    }

    if (
      record.time_in &&
      record.time_out &&
      Date.parse(record.time_out) < Date.parse(record.time_in)
    ) {
      return json({
        error: "Time out cannot be earlier than time in"
      }, 400);
    }

    if (
      record.notes !== undefined &&
      record.notes !== null &&
      (
        typeof record.notes !== "string" ||
        record.notes.length > 2000
      )
    ) {
      return json({ error: "Notes must be text of no more than 2000 characters" }, 400);
    }
  }

  const groupRows = await sql`
    SELECT id, name, is_active
    FROM attendance_groups
    WHERE id = ${groupId}
      AND organization_id = ${auth.organizationId}
    LIMIT 1
  `;

  if (groupRows.length === 0) {
    return json({ error: "Group not found" }, 404);
  }

  if (!groupRows[0].is_active) {
    const dateRows = await sql`
      SELECT ${attendanceDate}::date < CURRENT_DATE AS is_historical
    `;

    if (!dateRows[0].is_historical) {
      return json({
        error: "Attendance cannot be recorded for a current or future date in an inactive group"
      }, 400);
    }
  }

  const userId =
    auth.user.userId ||
    auth.user.user_id ||
    auth.user.id ||
    null;

  const createdBy =
    typeof userId === "string" &&
    attendanceUuidRegex.test(userId)
      ? userId
      : null;

  const recordsJson = JSON.stringify(
    records.map((record) => ({
      person_id: record.person_id,
      status: record.status,
      time_in: record.time_in || null,
      time_out: record.time_out || null,
      notes: record.notes ?? null
    }))
  );

  const result = await sql`
    WITH submitted AS (
      SELECT *
      FROM jsonb_to_recordset(${recordsJson}::jsonb)
        AS item(
          person_id uuid,
          status text,
          time_in timestamptz,
          time_out timestamptz,
          notes text
        )
    ),
    invalid AS (
      SELECT s.person_id
      FROM submitted s
      WHERE NOT EXISTS (
        SELECT 1
        FROM attendance_group_memberships m
        WHERE m.organization_id = ${auth.organizationId}
          AND m.person_id = s.person_id
          AND m.group_id = ${groupId}
          AND m.start_date <= ${attendanceDate}::date
          AND (
            m.end_date IS NULL
            OR m.end_date >= ${attendanceDate}::date
          )
      )
      OR NOT EXISTS (
        SELECT 1
        FROM people p
        WHERE p.id = s.person_id
          AND p.organization_id = ${auth.organizationId}
          AND p.entity_kind = 'Individual'
      )
      OR EXISTS (
        SELECT 1
        FROM attendance_records existing
        WHERE existing.organization_id = ${auth.organizationId}
          AND existing.person_id = s.person_id
          AND existing.attendance_date = ${attendanceDate}::date
          AND existing.group_id IS DISTINCT FROM ${groupId}
      )
    ),
    saved AS (
      INSERT INTO attendance_records (
        organization_id,
        person_id,
        group_id,
        attendance_date,
        status,
        time_in,
        time_out,
        notes,
        created_by
      )
      SELECT
        ${auth.organizationId},
        s.person_id,
        ${groupId},
        ${attendanceDate}::date,
        s.status,
        s.time_in,
        s.time_out,
        s.notes,
        ${createdBy}::uuid
      FROM submitted s
      WHERE NOT EXISTS (SELECT 1 FROM invalid)
      ON CONFLICT (organization_id, person_id, attendance_date)
      DO UPDATE SET
        status = EXCLUDED.status,
        time_in = EXCLUDED.time_in,
        time_out = EXCLUDED.time_out,
        notes = EXCLUDED.notes,
        updated_at = NOW()
      RETURNING *
    )
    SELECT
      (SELECT COUNT(*) FROM invalid)::int AS invalid_count,
      (SELECT COUNT(*) FROM saved)::int AS saved_count,
      COALESCE(
        (SELECT json_agg(saved) FROM saved),
        '[]'::json
      ) AS records
  `;

  const invalidCount = Number(result[0]?.invalid_count || 0);

  if (invalidCount > 0) {
    return json({
      error: "Some people are not members of this group on the selected date, or already have attendance recorded under another group. No attendance records were saved.",
      invalid_count: invalidCount
    }, 400);
  }

  if (Number(result[0]?.saved_count || 0) > 0) {
    await broadcastRealtime(auth.organizationId, {
      resource: "attendance_records",
      action: "saved",
      recordId: String(groupId)
    });
  }

  return json({
    success: true,
    message: "Daily attendance saved successfully",
    attendance_date: attendanceDate,
    group: groupRows[0],
    saved_count: Number(result[0]?.saved_count || 0),
    records: result[0]?.records || []
  });
}

// ============================================================
// ATTENDANCE - MONTHLY REPORT
// GET /api/attendance/reports/monthly?month=YYYY-MM&group_id=UUID
// ============================================================

if (
  path === "/api/attendance/reports/monthly" &&
  request.method === "GET"
) {
  const auth = await requireAuth();

  if (auth.error) return auth.error;

  const month = url.searchParams.get("month");
  const groupId = url.searchParams.get("group_id");

  const attendanceMonthRegex = /^\d{4}-(0[1-9]|1[0-2])$/;

  if (
    typeof month !== "string" ||
    !attendanceMonthRegex.test(month)
  ) {
    return json({
      error: "A valid report month is required in YYYY-MM format"
    }, 400);
  }

  if (
    groupId &&
    !attendanceUuidRegex.test(groupId)
  ) {
    return json({ error: "Invalid group ID" }, 400);
  }

  let selectedGroup = null;

  if (groupId) {
    const groupRows = await sql`
      SELECT id, name, group_type, is_active
      FROM attendance_groups
      WHERE id = ${groupId}
        AND organization_id = ${auth.organizationId}
      LIMIT 1
    `;

    if (groupRows.length === 0) {
      return json({ error: "Group not found" }, 404);
    }

    selectedGroup = groupRows[0];
  }

  const monthStart = `${month}-01`;

  const rows = await sql`
    WITH eligible AS (
      SELECT DISTINCT
        m.person_id,
        m.group_id
      FROM attendance_group_memberships m
      WHERE m.organization_id = ${auth.organizationId}
        AND m.start_date < (
          ${monthStart}::date + INTERVAL '1 month'
        )
        AND (
          m.end_date IS NULL
          OR m.end_date >= ${monthStart}::date
        )
        AND (
          ${groupId}::uuid IS NULL
          OR m.group_id = ${groupId}::uuid
        )
    ),
    monthly_stats AS (
      SELECT
        ar.person_id,
        ar.group_id,
        COUNT(*) FILTER (
          WHERE ar.status = 'Present'
        )::int AS present_count,
        COUNT(*) FILTER (
          WHERE ar.status = 'Absent'
        )::int AS absent_count,
        COUNT(*) FILTER (
          WHERE ar.status = 'Late'
        )::int AS late_count,
        COUNT(*) FILTER (
          WHERE ar.status = 'Excused'
        )::int AS excused_count,
        COUNT(*) FILTER (
          WHERE ar.status = 'Leave'
        )::int AS leave_count,
        COUNT(*) FILTER (
          WHERE ar.status = 'Off Duty'
        )::int AS off_duty_count
      FROM attendance_records ar
      WHERE ar.organization_id = ${auth.organizationId}
        AND ar.attendance_date >= ${monthStart}::date
        AND ar.attendance_date < (
          ${monthStart}::date + INTERVAL '1 month'
        )
        AND (
          ${groupId}::uuid IS NULL
          OR ar.group_id = ${groupId}::uuid
        )
        AND EXISTS (
          SELECT 1
          FROM attendance_group_memberships m
          WHERE m.organization_id = ar.organization_id
            AND m.person_id = ar.person_id
            AND m.group_id = ar.group_id
            AND m.start_date <= ar.attendance_date
            AND (
              m.end_date IS NULL
              OR m.end_date >= ar.attendance_date
            )
        )
      GROUP BY ar.person_id, ar.group_id
    )
    SELECT
      p.id AS person_id,
      p.reference_number,
      p.first_name,
      p.last_name,
      COALESCE((
        SELECT opt.display_name
        FROM people_person_types ppt
        INNER JOIN organization_person_types opt
          ON opt.id = ppt.person_type_id
         AND opt.organization_id = ppt.organization_id
        WHERE ppt.organization_id = p.organization_id
          AND ppt.person_id = p.id
          AND ppt.is_primary = TRUE
        LIMIT 1
      ), p.person_type) AS person_type,
      p.status AS person_status,
      g.id AS group_id,
      g.name AS group_name,
      g.group_type,
      COALESCE(s.present_count, 0)::int AS present_count,
      COALESCE(s.absent_count, 0)::int AS absent_count,
      COALESCE(s.late_count, 0)::int AS late_count,
      COALESCE(s.excused_count, 0)::int AS excused_count,
      COALESCE(s.leave_count, 0)::int AS leave_count,
      COALESCE(s.off_duty_count, 0)::int AS off_duty_count,
      (
        COALESCE(s.present_count, 0) +
        COALESCE(s.absent_count, 0) +
        COALESCE(s.late_count, 0)
      )::int AS recorded_days,
      COALESCE(
        ROUND(
          (
            (
              COALESCE(s.present_count, 0) +
              COALESCE(s.late_count, 0)
            ) * 100.0
          ) /
          NULLIF(
            COALESCE(s.present_count, 0) +
            COALESCE(s.absent_count, 0) +
            COALESCE(s.late_count, 0),
            0
          ),
          2
        ),
        0
      ) AS attendance_percentage
    FROM eligible e
    INNER JOIN people p
      ON p.id = e.person_id
      AND p.organization_id = ${auth.organizationId}
      AND p.entity_kind = 'Individual'
    INNER JOIN attendance_groups g
      ON g.id = e.group_id
      AND g.organization_id = ${auth.organizationId}
    LEFT JOIN monthly_stats s
      ON s.person_id = e.person_id
      AND s.group_id = e.group_id
    ORDER BY
      g.name ASC,
      p.first_name ASC,
      p.last_name ASC
  `;

  return json({
    success: true,
    month,
    group: selectedGroup,
    total: rows.length,
    records: rows
  });
}
      // ============================================================
      // ORGANIZATION PERSON TYPES
      // ============================================================

      // GET configured types for the authenticated organization
      if (
        path === "/api/organization-person-types" &&
        request.method === "GET"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        const types = await sql`
          SELECT
            id,
            organization_id,
            type_key,
            display_name,
            is_active,
            sort_order,
            created_at,
            updated_at
          FROM organization_person_types
          WHERE organization_id = ${auth.organizationId}
          ORDER BY sort_order ASC, display_name ASC
        `;

        return json({
          success: true,
          total: types.length,
          person_types: types
        });
      }

      // Initialize missing approved defaults without removing custom types
      if (
        path === "/api/organization-person-types/initialize" &&
        request.method === "POST"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        const organizations = await sql`
          SELECT
            id,
            organization_category,
            organization_type
          FROM organizations
          WHERE id = ${auth.organizationId}
          LIMIT 1
        `;

        if (organizations.length === 0) {
          return json(
            { error: "Organization not found" },
            404
          );
        }

        const organization = organizations[0];

        const category =
          normalizeOrganizationCategory(
            organization.organization_category ||
            organization.organization_type
          ) || "company";

        const defaultNames =
          DEFAULT_PERSON_TYPES_BY_CATEGORY[category] ||
          DEFAULT_PERSON_TYPES_BY_CATEGORY.other;

        const existing = await sql`
          SELECT type_key
          FROM organization_person_types
          WHERE organization_id = ${auth.organizationId}
        `;

        const existingKeys = new Set(
          existing.map((row) => row.type_key)
        );

        const missingDefaults = defaultNames
          .map((displayName, index) => {
            const typeKey = displayName
              .trim()
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "_")
              .replace(/^_+|_+$/g, "");

            return {
              displayName,
              typeKey,
              sortOrder: (index + 1) * 10
            };
          })
          .filter((item) => !existingKeys.has(item.typeKey));

        const insertQueries = missingDefaults.map(
          ({ displayName, typeKey, sortOrder }) => sql`
            INSERT INTO organization_person_types (
              organization_id,
              type_key,
              display_name,
              sort_order
            )
            VALUES (
              ${auth.organizationId},
              ${typeKey},
              ${displayName},
              ${sortOrder}
            )
            ON CONFLICT (organization_id, type_key)
            DO NOTHING
          `
        );

        if (insertQueries.length > 0) {
          await sql.transaction(insertQueries);
        }

        const initialized = missingDefaults.length > 0;

        const types = await sql`
          SELECT
            id,
            organization_id,
            type_key,
            display_name,
            is_active,
            sort_order,
            created_at,
            updated_at
          FROM organization_person_types
          WHERE organization_id = ${auth.organizationId}
          ORDER BY sort_order ASC, display_name ASC
        `;

        return json({
          success: true,
          initialized,
          message: initialized
            ? "Missing default person types added"
            : "Default person types already present",
          total: types.length,
          person_types: types
        });
      }

      // ============================================================
      // ORGANIZATION PERSON TYPES - CREATE
      // ============================================================

      if (
        path === "/api/organization-person-types" &&
        request.method === "POST"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        let body;

        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON request body" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "Invalid request body" }, 400);
        }

        const displayName =
          typeof body.display_name === "string"
            ? body.display_name.trim()
            : "";

        if (!displayName || displayName.length > 80) {
          return json(
            { error: "Person type name is required and must not exceed 80 characters" },
            400
          );
        }

        const typeKey = displayName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "_")
          .replace(/^_+|_+$/g, "");

        if (!typeKey) {
          return json(
            { error: "Person type name must contain letters or numbers" },
            400
          );
        }

        const duplicate = await sql`
          SELECT id
          FROM organization_person_types
          WHERE organization_id = ${auth.organizationId}
            AND LOWER(display_name) = LOWER(${displayName})
          LIMIT 1
        `;

        if (duplicate.length > 0) {
          return json(
            { error: "A person type with this name already exists" },
            409
          );
        }

        const orderRows = await sql`
          SELECT COALESCE(MAX(sort_order), 0)::int AS max_order
          FROM organization_person_types
          WHERE organization_id = ${auth.organizationId}
        `;

        try {
          const result = await sql`
            INSERT INTO organization_person_types (
              organization_id,
              type_key,
              display_name,
              sort_order
            )
            VALUES (
              ${auth.organizationId},
              ${typeKey},
              ${displayName},
              ${(orderRows[0]?.max_order || 0) + 10}
            )
            RETURNING *
          `;

          return json(
            {
              success: true,
              person_type: result[0]
            },
            201
          );
        } catch (error) {
          if (error?.code === "23505") {
            return json(
              { error: "This person type already exists or its key conflicts with an existing type" },
              409
            );
          }

          throw error;
        }
      }

      // ============================================================
      // ORGANIZATION PERSON TYPES - RENAME / REORDER
      // ============================================================

      const organizationPersonTypeIdMatch = path.match(
        /^\/api\/organization-person-types\/([^/]+)$/
      );

      const organizationPersonTypeDeactivateMatch = path.match(
        /^\/api\/organization-person-types\/([^/]+)\/deactivate$/
      );

      const organizationPersonTypeUuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

      if (
        organizationPersonTypeIdMatch &&
        request.method === "PUT"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        const typeId = organizationPersonTypeIdMatch[1];

        if (!organizationPersonTypeUuidRegex.test(typeId)) {
          return json({ error: "Invalid person type ID" }, 400);
        }

        let body;

        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON request body" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "Invalid request body" }, 400);
        }

        const hasName = Object.prototype.hasOwnProperty.call(
          body,
          "display_name"
        );

        const hasOrder = Object.prototype.hasOwnProperty.call(
          body,
          "sort_order"
        );

        if (!hasName && !hasOrder) {
          return json(
            { error: "Provide display_name, sort_order, or both" },
            400
          );
        }

        let displayName = null;

        if (hasName) {
          displayName =
            typeof body.display_name === "string"
              ? body.display_name.trim()
              : "";

          if (!displayName || displayName.length > 80) {
            return json(
              { error: "Person type name is required and must not exceed 80 characters" },
              400
            );
          }

          const duplicate = await sql`
            SELECT id
            FROM organization_person_types
            WHERE organization_id = ${auth.organizationId}
              AND LOWER(display_name) = LOWER(${displayName})
              AND id <> ${typeId}
            LIMIT 1
          `;

          if (duplicate.length > 0) {
            return json(
              { error: "Another person type already uses this name" },
              409
            );
          }
        }

        let sortOrder = null;

        if (hasOrder) {
          if (
            !Number.isInteger(body.sort_order) ||
            body.sort_order < 0 ||
            body.sort_order > 1000000
          ) {
            return json(
              { error: "sort_order must be an integer between 0 and 1000000" },
              400
            );
          }

          sortOrder = body.sort_order;
        }

        const result = await sql`
          UPDATE organization_person_types
          SET
            display_name = CASE
              WHEN ${hasName} THEN ${displayName}
              ELSE display_name
            END,
            sort_order = CASE
              WHEN ${hasOrder} THEN ${sortOrder}
              ELSE sort_order
            END,
            updated_at = NOW()
          WHERE id = ${typeId}
            AND organization_id = ${auth.organizationId}
          RETURNING *
        `;

        if (result.length === 0) {
          return json({ error: "Person type not found" }, 404);
        }

        return json({
          success: true,
          person_type: result[0]
        });
      }

      // ============================================================
      // ORGANIZATION PERSON TYPES - DEACTIVATE
      // ============================================================

      if (
        organizationPersonTypeDeactivateMatch &&
        request.method === "PATCH"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        const typeId = organizationPersonTypeDeactivateMatch[1];

        if (!organizationPersonTypeUuidRegex.test(typeId)) {
          return json({ error: "Invalid person type ID" }, 400);
        }

        const existing = await sql`
          SELECT id, display_name, is_active
          FROM organization_person_types
          WHERE id = ${typeId}
            AND organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (existing.length === 0) {
          return json({ error: "Person type not found" }, 404);
        }

        if (!existing[0].is_active) {
          return json({
            success: true,
            message: "Person type is already inactive",
            person_type: existing[0]
          });
        }

        const lockType = sql`
          SELECT id
          FROM organization_person_types
          WHERE id = ${typeId}
            AND organization_id = ${auth.organizationId}
          FOR UPDATE
        `;

        const deactivateType = sql`
          UPDATE organization_person_types
          SET
            is_active = FALSE,
            updated_at = NOW()
          WHERE id = ${typeId}
            AND organization_id = ${auth.organizationId}
            AND is_active = TRUE
            AND NOT EXISTS (
              SELECT 1
              FROM people_person_types
              WHERE organization_id = ${auth.organizationId}
                AND person_type_id = ${typeId}
            )
        `;

        await sql.transaction([
          lockType,
          deactivateType
        ]);

        const finalType = await sql`
          SELECT *
          FROM organization_person_types
          WHERE id = ${typeId}
            AND organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (finalType.length === 0) {
          return json({ error: "Person type not found" }, 404);
        }

        if (!finalType[0].is_active) {
          return json({
            success: true,
            message: "Person type deactivated. The type record has been preserved.",
            person_type: finalType[0]
          });
        }

        const assignments = await sql`
          SELECT COUNT(*)::int AS total
          FROM people_person_types
          WHERE organization_id = ${auth.organizationId}
            AND person_type_id = ${typeId}
        `;

        if (Number(assignments[0]?.total || 0) > 0) {
          return json(
            {
              error: "This type is still assigned to People records. Reassign those records before deactivating it.",
              assigned_people: assignments[0].total
            },
            409
          );
        }

        return json({
          error: "Person type could not be deactivated. Please retry."
        }, 500);
      }
            // PEOPLE - ROUTE MATCHING
      // ============================================================

      const peopleIdMatch = path.match(
        /^\/api\/people\/([^/]+)$/
      );

      const peopleUuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;


      const allowedPersonStatuses = [
        "Active",
        "Inactive"
      ];

      const normalizePeopleContacts = (value) => {
        if (!Array.isArray(value)) {
          return { error: "Contacts must be supplied as an array" };
        }

        const allowedSlots = [
          "parent_guardian_1",
          "parent_guardian_2",
          "next_of_kin"
        ];

        if (value.length > 3) {
          return { error: "A maximum of three contact records is allowed" };
        }

        const seen = new Set();
        const contacts = [];

        for (const item of value) {
          if (!item || typeof item !== "object" || Array.isArray(item)) {
            return { error: "Invalid contact record" };
          }

          if (!allowedSlots.includes(item.contact_type)) {
            return { error: "Invalid contact type" };
          }

          if (seen.has(item.contact_type)) {
            return { error: "Each contact section can only have one active record" };
          }

          seen.add(item.contact_type);

          const fields = {};
          for (const field of [
            "full_name",
            "relationship",
            "phone",
            "alternative_phone",
            "email",
            "address"
          ]) {
            const raw = item[field];
            if (raw !== undefined && raw !== null && typeof raw !== "string") {
              return { error: `Invalid ${field} value` };
            }
            fields[field] = typeof raw === "string" ? raw.trim() : "";
          }

          const emergency = item.is_emergency_contact === true;

          if (
            item.is_emergency_contact !== undefined &&
            typeof item.is_emergency_contact !== "boolean"
          ) {
            return { error: "Invalid emergency contact designation" };
          }

          if (item.contact_type !== "next_of_kin" && emergency) {
            return { error: "Only Next of Kin can be designated as an emergency contact" };
          }

          const hasDetails = Object.values(fields).some(Boolean) || emergency;
          if (!hasDetails) continue;

          if (!fields.full_name) {
            return { error: "Full name is required when contact details are entered" };
          }

          const limits = {
            full_name: 200,
            relationship: 100,
            phone: 50,
            alternative_phone: 50,
            email: 254,
            address: 1000
          };

          for (const [field, limit] of Object.entries(limits)) {
            if (fields[field].length > limit) {
              return { error: `${field} exceeds the maximum length of ${limit}` };
            }
          }

          if (
            fields.email &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)
          ) {
            return { error: "Enter a valid contact email address" };
          }

          contacts.push({
            contact_type: item.contact_type,
            ...fields,
            is_emergency_contact: emergency
          });
        }

        return { contacts };
      };

      // ============================================================
      // ============================================================
      // PEOPLE - GET ALL
      // ============================================================

      if (
        path === "/api/people" &&
        request.method === "GET"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        const personType = url.searchParams.get("person_type");
        const personTypeId = url.searchParams.get("person_type_id");
        const status = url.searchParams.get("status");
        const entityKind = url.searchParams.get("entity_kind");

        if (personTypeId && !peopleUuidRegex.test(personTypeId)) {
          return json({ error: "Invalid person type ID" }, 400);
        }

        if (
          status &&
          !allowedPersonStatuses.includes(status)
        ) {
          return json({ error: "Invalid status" }, 400);
        }

        if (
          entityKind &&
          !["Individual", "Organization"].includes(entityKind)
        ) {
          return json({ error: "Invalid entity kind" }, 400);
        }

        const rows = await sql`
          SELECT
            p.*,
            COALESCE(primary_type.display_name, p.person_type)
              AS primary_person_type,
            COALESCE(type_data.person_types, '[]'::json)
              AS person_types,
            COALESCE(contact_data.contacts, '[]'::json)
              AS contacts
          FROM people p

          LEFT JOIN LATERAL (
            SELECT opt.display_name
            FROM people_person_types ppt
            INNER JOIN organization_person_types opt
              ON opt.id = ppt.person_type_id
             AND opt.organization_id = ppt.organization_id
            WHERE ppt.organization_id = p.organization_id
              AND ppt.person_id = p.id
              AND ppt.is_primary = TRUE
            LIMIT 1
          ) primary_type ON TRUE

          LEFT JOIN LATERAL (
            SELECT json_agg(
              json_build_object(
                'id', opt.id,
                'type_key', opt.type_key,
                'display_name', opt.display_name,
                'is_primary', ppt.is_primary,
                'is_active', opt.is_active
              )
              ORDER BY
                ppt.is_primary DESC,
                opt.sort_order ASC,
                opt.display_name ASC
            ) AS person_types
            FROM people_person_types ppt
            INNER JOIN organization_person_types opt
              ON opt.id = ppt.person_type_id
             AND opt.organization_id = ppt.organization_id
            WHERE ppt.organization_id = p.organization_id
              AND ppt.person_id = p.id
          ) type_data ON TRUE

          LEFT JOIN LATERAL (
            SELECT json_agg(
              json_build_object(
                'contact_type', pc.contact_type,
                'full_name', pc.full_name,
                'relationship', pc.relationship,
                'phone', pc.phone,
                'alternative_phone', pc.alternative_phone,
                'email', pc.email,
                'address', pc.address,
                'is_emergency_contact', pc.is_emergency_contact
              )
              ORDER BY
                CASE pc.contact_type
                  WHEN 'parent_guardian_1' THEN 1
                  WHEN 'parent_guardian_2' THEN 2
                  ELSE 3
                END
            ) AS contacts
            FROM people_contacts pc
            WHERE pc.organization_id = p.organization_id
              AND pc.person_id = p.id
              AND pc.is_active = TRUE
          ) contact_data ON TRUE

          WHERE p.organization_id = ${auth.organizationId}
            AND (
              ${personType}::text IS NULL
              OR EXISTS (
                SELECT 1
                FROM people_person_types filter_ppt
                INNER JOIN organization_person_types filter_opt
                  ON filter_opt.id = filter_ppt.person_type_id
                 AND filter_opt.organization_id = filter_ppt.organization_id
                WHERE filter_ppt.organization_id = p.organization_id
                  AND filter_ppt.person_id = p.id
                  AND LOWER(filter_opt.display_name) = LOWER(${personType})
              )
              OR (
                NOT EXISTS (
                  SELECT 1
                  FROM people_person_types legacy_ppt
                  WHERE legacy_ppt.organization_id = p.organization_id
                    AND legacy_ppt.person_id = p.id
                )
                AND LOWER(p.person_type) = LOWER(${personType})
              )
            )
            AND (
              ${personTypeId}::uuid IS NULL
              OR EXISTS (
                SELECT 1
                FROM people_person_types id_ppt
                WHERE id_ppt.organization_id = p.organization_id
                  AND id_ppt.person_id = p.id
                  AND id_ppt.person_type_id = ${personTypeId}::uuid
              )
            )
            AND (
              ${status}::text IS NULL
              OR p.status = ${status}
            )
            AND (
              ${entityKind}::text IS NULL
              OR p.entity_kind = ${entityKind}
            )

          ORDER BY
            CASE
              WHEN p.entity_kind = 'Organization'
                THEN p.organization_name
              ELSE p.last_name
            END ASC NULLS LAST,
            p.first_name ASC NULLS LAST
        `;

        return json(rows);
      }

      // ============================================================
      // PEOPLE - GET ONE
      // ============================================================

      if (
        peopleIdMatch &&
        request.method === "GET"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        const id = peopleIdMatch[1];

        if (!peopleUuidRegex.test(id)) {
          return json({ error: "Invalid person ID" }, 400);
        }

        const rows = await sql`
          SELECT
            p.*,
            COALESCE(primary_type.display_name, p.person_type)
              AS primary_person_type,
            COALESCE(type_data.person_types, '[]'::json)
              AS person_types,
            COALESCE(contact_data.contacts, '[]'::json)
              AS contacts
          FROM people p

          LEFT JOIN LATERAL (
            SELECT opt.display_name
            FROM people_person_types ppt
            INNER JOIN organization_person_types opt
              ON opt.id = ppt.person_type_id
             AND opt.organization_id = ppt.organization_id
            WHERE ppt.organization_id = p.organization_id
              AND ppt.person_id = p.id
              AND ppt.is_primary = TRUE
            LIMIT 1
          ) primary_type ON TRUE

          LEFT JOIN LATERAL (
            SELECT json_agg(
              json_build_object(
                'id', opt.id,
                'type_key', opt.type_key,
                'display_name', opt.display_name,
                'is_primary', ppt.is_primary,
                'is_active', opt.is_active
              )
              ORDER BY
                ppt.is_primary DESC,
                opt.sort_order ASC,
                opt.display_name ASC
            ) AS person_types
            FROM people_person_types ppt
            INNER JOIN organization_person_types opt
              ON opt.id = ppt.person_type_id
             AND opt.organization_id = ppt.organization_id
            WHERE ppt.organization_id = p.organization_id
              AND ppt.person_id = p.id
          ) type_data ON TRUE

          LEFT JOIN LATERAL (
            SELECT json_agg(
              json_build_object(
                'contact_type', pc.contact_type,
                'full_name', pc.full_name,
                'relationship', pc.relationship,
                'phone', pc.phone,
                'alternative_phone', pc.alternative_phone,
                'email', pc.email,
                'address', pc.address,
                'is_emergency_contact', pc.is_emergency_contact
              )
              ORDER BY
                CASE pc.contact_type
                  WHEN 'parent_guardian_1' THEN 1
                  WHEN 'parent_guardian_2' THEN 2
                  ELSE 3
                END
            ) AS contacts
            FROM people_contacts pc
            WHERE pc.organization_id = p.organization_id
              AND pc.person_id = p.id
              AND pc.is_active = TRUE
          ) contact_data ON TRUE

          WHERE p.id = ${id}
            AND p.organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (rows.length === 0) {
          return json({ error: "Person not found" }, 404);
        }

        return json(rows[0]);
      }

      // ============================================================
      // PEOPLE - CREATE
      // ============================================================

      if (
        path === "/api/people" &&
        request.method === "POST"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        const body = await request.json();

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "Invalid request body" }, 400);
        }

        const entityKind = body.entity_kind || "Individual";

        let normalizedContacts = [];

        if (body.contacts !== undefined) {
          const contactResult = normalizePeopleContacts(body.contacts);
          if (contactResult.error) {
            return json({ error: contactResult.error }, 400);
          }
          normalizedContacts = contactResult.contacts;
        }

        if (entityKind === "Organization" && normalizedContacts.length > 0) {
          return json({
            error: "Parent, guardian and next-of-kin contacts are only available for individuals"
          }, 400);
        }

        if (!["Individual", "Organization"].includes(entityKind)) {
          return json({ error: "Invalid entity kind" }, 400);
        }

        const firstName =
          typeof body.first_name === "string"
            ? body.first_name.trim()
            : "";

        const lastName =
          typeof body.last_name === "string"
            ? body.last_name.trim()
            : "";

        const organizationName =
          typeof body.organization_name === "string"
            ? body.organization_name.trim()
            : "";

        if (entityKind === "Individual" && (!firstName || !lastName)) {
          return json({
            error: "First name and last name are required for individuals"
          }, 400);
        }

        if (entityKind === "Organization" && !organizationName) {
          return json({
            error: "Organization name is required"
          }, 400);
        }

        const status = body.status || "Active";

        if (!allowedPersonStatuses.includes(status)) {
          return json({ error: "Invalid status" }, 400);
        }

        if (
          !Array.isArray(body.person_type_ids) ||
          body.person_type_ids.length === 0
        ) {
          return json({
            error: "Select at least one person type"
          }, 400);
        }

        const personTypeIds = body.person_type_ids;

        if (
          personTypeIds.some(
            id => typeof id !== "string" || !peopleUuidRegex.test(id)
          ) ||
          new Set(personTypeIds.map(typeId => typeId.toLowerCase())).size !== personTypeIds.length
        ) {
          return json({
            error: "Person type IDs must be valid and unique"
          }, 400);
        }

        const primaryPersonTypeId = body.primary_person_type_id;

        if (
          typeof primaryPersonTypeId !== "string" ||
          !peopleUuidRegex.test(primaryPersonTypeId) ||
          !personTypeIds.some(typeId => typeId.toLowerCase() === primaryPersonTypeId.toLowerCase())
        ) {
          return json({
            error: "Choose exactly one primary type from the selected types"
          }, 400);
        }

        const referenceNumber =
          body.reference_number
            ? String(body.reference_number).trim()
            : null;

        const selectedTypes = await sql`
          SELECT id, type_key, display_name, is_active, sort_order
          FROM organization_person_types
          WHERE organization_id = ${auth.organizationId}
            AND id = ANY(${personTypeIds}::uuid[])
            AND is_active = TRUE
        `;

        if (selectedTypes.length !== personTypeIds.length) {
          return json({
            error: "One or more selected person types are invalid or inactive"
          }, 400);
        }

        const primaryType = selectedTypes.find(
          type => type.id.toLowerCase() === primaryPersonTypeId.toLowerCase()
        );

        if (!primaryType) {
          return json({
            error: "The primary person type is invalid"
          }, 400);
        }

        const personId = crypto.randomUUID();

        const lockSelectedTypes = sql`
          SELECT id
          FROM organization_person_types
          WHERE organization_id = ${auth.organizationId}
            AND id = ANY(${personTypeIds}::uuid[])
          ORDER BY id
          FOR SHARE
        `;

        const insertPerson = sql`
          INSERT INTO people (
            id,
            organization_id,
            entity_kind,
            organization_name,
            person_type,
            reference_number,
            first_name,
            last_name,
            email,
            phone,
            date_of_birth,
            gender,
            address,
            role,
            start_date,
            status,
            notes
          )
          SELECT
            ${personId},
            ${auth.organizationId},
            ${entityKind},
            ${entityKind === "Organization" ? organizationName : null},
            ${primaryType.display_name},
            ${referenceNumber},
            ${entityKind === "Individual" ? firstName : null},
            ${entityKind === "Individual" ? lastName : null},
            ${body.email || null},
            ${body.phone || null},
            ${entityKind === "Individual" ? body.date_of_birth || null : null},
            ${entityKind === "Individual" ? body.gender || null : null},
            ${body.address || null},
            ${body.role || null},
            ${body.start_date || null},
            ${status},
            ${body.notes || null}
          WHERE (
            SELECT COUNT(*)
            FROM organization_person_types
            WHERE organization_id = ${auth.organizationId}
              AND id = ANY(${personTypeIds}::uuid[])
              AND is_active = TRUE
          ) = ${personTypeIds.length}
        `;

        const contactInsert = sql`
          INSERT INTO people_contacts (
            organization_id,
            person_id,
            contact_type,
            full_name,
            relationship,
            phone,
            alternative_phone,
            email,
            address,
            is_emergency_contact
          )
          SELECT
            ${auth.organizationId},
            ${personId},
            c.contact_type,
            c.full_name,
            NULLIF(c.relationship, ''),
            NULLIF(c.phone, ''),
            NULLIF(c.alternative_phone, ''),
            NULLIF(c.email, ''),
            NULLIF(c.address, ''),
            c.is_emergency_contact
          FROM jsonb_to_recordset(${JSON.stringify(normalizedContacts)}::jsonb) AS c(
            contact_type text,
            full_name text,
            relationship text,
            phone text,
            alternative_phone text,
            email text,
            address text,
            is_emergency_contact boolean
          )
          WHERE EXISTS (
            SELECT 1
            FROM people
            WHERE id = ${personId}
              AND organization_id = ${auth.organizationId}
              AND entity_kind = 'Individual'
          )
        `;

        const assignmentQueries = selectedTypes.map(type => sql`
          INSERT INTO people_person_types (
            organization_id,
            person_id,
            person_type_id,
            is_primary
          )
          SELECT
            ${auth.organizationId},
            ${personId},
            ${type.id},
            ${type.id.toLowerCase() === primaryPersonTypeId.toLowerCase()}
          WHERE EXISTS (
            SELECT 1
            FROM people
            WHERE id = ${personId}
              AND organization_id = ${auth.organizationId}
          )
        `);
        try {
          await sql.transaction([
            lockSelectedTypes,
            insertPerson,
            contactInsert,
            ...assignmentQueries
          ]);

          const createdRows = await sql`
            SELECT *
            FROM people
            WHERE id = ${personId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (createdRows.length === 0) {
            return json({
              error: "One or more selected person types became inactive. Refresh and try again."
            }, 409);
          }

          const createdContactRows = await sql`
            SELECT contact_type, full_name, relationship, phone,
                   alternative_phone, email, address, is_emergency_contact
            FROM people_contacts
            WHERE organization_id = ${auth.organizationId}
              AND person_id = ${personId}
              AND is_active = TRUE
            ORDER BY CASE contact_type
              WHEN 'parent_guardian_1' THEN 1
              WHEN 'parent_guardian_2' THEN 2
              ELSE 3
            END
          `;
          await broadcastRealtime(auth.organizationId, { resource: "people", action: "created", recordId: String(personId) });
          return json({
            ...createdRows[0],
            contacts: createdContactRows,
            primary_person_type: primaryType.display_name,
            person_types: selectedTypes
              .sort((a, b) => a.sort_order - b.sort_order)
              .map(type => ({
                id: type.id,
                type_key: type.type_key,
                display_name: type.display_name,
                is_primary: type.id.toLowerCase() === primaryPersonTypeId.toLowerCase(),
                is_active: type.is_active
              }))
          }, 201);

        } catch (error) {
          if (error?.code === "23505") {
            return json({
              error: "This reference number already exists in this organisation"
            }, 409);
          }

          throw error;
        }
      }

      // ============================================================
      // PEOPLE - UPDATE
      // ============================================================

      if (
        peopleIdMatch &&
        request.method === "PUT"
      ) {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        const id = peopleIdMatch[1];

        if (!peopleUuidRegex.test(id)) {
          return json({ error: "Invalid person ID" }, 400);
        }

        const body = await request.json();

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "Invalid request body" }, 400);
        }

        const currentRows = await sql`
          SELECT *
          FROM people
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (currentRows.length === 0) {
          return json({ error: "Person not found" }, 404);
        }

        const current = currentRows[0];

        const contactsWereSupplied = Object.hasOwn(body, "contacts");
        let normalizedContacts = null;

        if (contactsWereSupplied) {
          const contactResult = normalizePeopleContacts(body.contacts);
          if (contactResult.error) {
            return json({ error: contactResult.error }, 400);
          }
          normalizedContacts = contactResult.contacts;
        }

        const entityKind = Object.hasOwn(body, "entity_kind")
          ? body.entity_kind
          : current.entity_kind;

        if (!["Individual", "Organization"].includes(entityKind)) {
          return json({ error: "Invalid entity kind" }, 400);
        }

        const firstName = Object.hasOwn(body, "first_name")
          ? (typeof body.first_name === "string" ? body.first_name.trim() : "")
          : (current.first_name || "");

        const lastName = Object.hasOwn(body, "last_name")
          ? (typeof body.last_name === "string" ? body.last_name.trim() : "")
          : (current.last_name || "");

        const organizationName = Object.hasOwn(body, "organization_name")
          ? (typeof body.organization_name === "string"
              ? body.organization_name.trim()
              : "")
          : (current.organization_name || "");

        if (entityKind === "Individual" && (!firstName || !lastName)) {
          return json({
            error: "First name and last name are required for individuals"
          }, 400);
        }

        if (entityKind === "Organization" && !organizationName) {
          return json({
            error: "Organization name is required"
          }, 400);
        }

        if (
          entityKind === "Organization" &&
          normalizedContacts !== null &&
          normalizedContacts.length > 0
        ) {
          return json({
            error: "Organization records cannot have parent, guardian or next-of-kin contacts"
          }, 400);
        }

        if (
          entityKind === "Organization" &&
          normalizedContacts === null
        ) {
          const existingContacts = await sql`
            SELECT id
            FROM people_contacts
            WHERE organization_id = ${auth.organizationId}
              AND person_id = ${id}
              AND is_active = TRUE
            LIMIT 1
          `;

          if (existingContacts.length > 0) {
            return json({
              error: "Clear the individual contact sections before changing this record to an Organization"
            }, 409);
          }
        }

        const status = Object.hasOwn(body, "status")
          ? body.status
          : current.status;

        if (!allowedPersonStatuses.includes(status)) {
          return json({ error: "Invalid status" }, 400);
        }

        const referenceNumber = Object.hasOwn(body, "reference_number")
          ? (body.reference_number ? String(body.reference_number).trim() : null)
          : current.reference_number;

        const email = Object.hasOwn(body, "email")
          ? body.email
          : current.email;

        const phone = Object.hasOwn(body, "phone")
          ? body.phone
          : current.phone;

        const address = Object.hasOwn(body, "address")
          ? body.address
          : current.address;

        const role = Object.hasOwn(body, "role")
          ? body.role
          : current.role;

        const startDate = Object.hasOwn(body, "start_date")
          ? body.start_date
          : current.start_date;

        const notes = Object.hasOwn(body, "notes")
          ? body.notes
          : current.notes;

        const dateOfBirth = entityKind === "Individual"
          ? (Object.hasOwn(body, "date_of_birth")
              ? body.date_of_birth
              : current.date_of_birth)
          : null;

        const gender = entityKind === "Individual"
          ? (Object.hasOwn(body, "gender")
              ? body.gender
              : current.gender)
          : null;

        let selectedTypes = null;
        let primaryType = null;

        if (Object.hasOwn(body, "person_type_ids")) {
          if (
            !Array.isArray(body.person_type_ids) ||
            body.person_type_ids.length === 0
          ) {
            return json({
              error: "Select at least one person type"
            }, 400);
          }

          const personTypeIds = body.person_type_ids;

          if (
            personTypeIds.some(
              typeId =>
                typeof typeId !== "string" ||
                !peopleUuidRegex.test(typeId)
            ) ||
            new Set(personTypeIds.map(typeId => typeId.toLowerCase())).size !== personTypeIds.length
          ) {
            return json({
              error: "Person type IDs must be valid and unique"
            }, 400);
          }

          const primaryPersonTypeId = body.primary_person_type_id;

          if (
            typeof primaryPersonTypeId !== "string" ||
            !peopleUuidRegex.test(primaryPersonTypeId) ||
            !personTypeIds.some(typeId => typeId.toLowerCase() === primaryPersonTypeId.toLowerCase())
          ) {
            return json({
              error: "Choose exactly one primary type from the selected types"
            }, 400);
          }

          selectedTypes = await sql`
            SELECT id, type_key, display_name, is_active, sort_order
            FROM organization_person_types
            WHERE organization_id = ${auth.organizationId}
              AND id = ANY(${personTypeIds}::uuid[])
              AND is_active = TRUE
          `;

          if (selectedTypes.length !== personTypeIds.length) {
            return json({
              error: "One or more selected person types are invalid or inactive"
            }, 400);
          }

          primaryType = selectedTypes.find(
            type => type.id.toLowerCase() === primaryPersonTypeId.toLowerCase()
          );

          if (!primaryType) {
            return json({
              error: "The primary person type is invalid"
            }, 400);
          }
        }

        const legacyPersonType = primaryType
          ? primaryType.display_name
          : current.person_type;

        const selectedTypeIds = selectedTypes === null
          ? []
          : selectedTypes.map(type => type.id);

        const updatePerson = sql`
          UPDATE people
          SET
            entity_kind = ${entityKind},
            organization_name = ${
              entityKind === "Organization" ? organizationName : null
            },
            first_name = ${
              entityKind === "Individual" ? firstName : null
            },
            last_name = ${
              entityKind === "Individual" ? lastName : null
            },
            person_type = ${legacyPersonType},
            reference_number = ${referenceNumber},
            email = ${email},
            phone = ${phone},
            date_of_birth = ${dateOfBirth},
            gender = ${gender},
            address = ${address},
            role = ${role},
            start_date = ${startDate},
            status = ${status},
            notes = ${notes},
            updated_at = NOW()
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
            AND (
              ${selectedTypes === null}
              OR (
                SELECT COUNT(*)
                FROM organization_person_types
                WHERE organization_id = ${auth.organizationId}
                  AND id = ANY(${selectedTypeIds}::uuid[])
                  AND is_active = TRUE
              ) = ${selectedTypeIds.length}
            )
          RETURNING id
        `;

        const transactionQueries = [];

        if (selectedTypes !== null) {
          transactionQueries.push(sql`
            SELECT id
            FROM organization_person_types
            WHERE organization_id = ${auth.organizationId}
              AND id = ANY(${selectedTypeIds}::uuid[])
            ORDER BY id
            FOR SHARE
          `);
        }

        transactionQueries.push(updatePerson);

        if (contactsWereSupplied) {
          const contactsJson = JSON.stringify(normalizedContacts);

          transactionQueries.push(sql`
            UPDATE people_contacts pc
            SET
              is_active = FALSE,
              updated_at = NOW()
            WHERE pc.organization_id = ${auth.organizationId}
              AND pc.person_id = ${id}
              AND pc.is_active = TRUE
              AND NOT EXISTS (
                SELECT 1
                FROM jsonb_to_recordset(${contactsJson}::jsonb) AS c(
                  contact_type text,
                  full_name text,
                  relationship text,
                  phone text,
                  alternative_phone text,
                  email text,
                  address text,
                  is_emergency_contact boolean
                )
                WHERE c.contact_type = pc.contact_type
                  AND c.full_name IS NOT DISTINCT FROM pc.full_name
                  AND NULLIF(c.relationship, '') IS NOT DISTINCT FROM pc.relationship
                  AND NULLIF(c.phone, '') IS NOT DISTINCT FROM pc.phone
                  AND NULLIF(c.alternative_phone, '') IS NOT DISTINCT FROM pc.alternative_phone
                  AND NULLIF(c.email, '') IS NOT DISTINCT FROM pc.email
                  AND NULLIF(c.address, '') IS NOT DISTINCT FROM pc.address
                  AND c.is_emergency_contact = pc.is_emergency_contact
              )
          `);

          transactionQueries.push(sql`
            INSERT INTO people_contacts (
              organization_id,
              person_id,
              contact_type,
              full_name,
              relationship,
              phone,
              alternative_phone,
              email,
              address,
              is_emergency_contact
            )
            SELECT
              ${auth.organizationId},
              ${id},
              c.contact_type,
              c.full_name,
              NULLIF(c.relationship, ''),
              NULLIF(c.phone, ''),
              NULLIF(c.alternative_phone, ''),
              NULLIF(c.email, ''),
              NULLIF(c.address, ''),
              c.is_emergency_contact
            FROM jsonb_to_recordset(${contactsJson}::jsonb) AS c(
              contact_type text,
              full_name text,
              relationship text,
              phone text,
              alternative_phone text,
              email text,
              address text,
              is_emergency_contact boolean
            )
            WHERE EXISTS (
              SELECT 1
              FROM people
              WHERE id = ${id}
                AND organization_id = ${auth.organizationId}
                AND entity_kind = 'Individual'
            )
            AND NOT EXISTS (
              SELECT 1
              FROM people_contacts pc
              WHERE pc.organization_id = ${auth.organizationId}
                AND pc.person_id = ${id}
                AND pc.contact_type = c.contact_type
                AND pc.is_active = TRUE
                AND pc.full_name IS NOT DISTINCT FROM c.full_name
                AND pc.relationship IS NOT DISTINCT FROM NULLIF(c.relationship, '')
                AND pc.phone IS NOT DISTINCT FROM NULLIF(c.phone, '')
                AND pc.alternative_phone IS NOT DISTINCT FROM NULLIF(c.alternative_phone, '')
                AND pc.email IS NOT DISTINCT FROM NULLIF(c.email, '')
                AND pc.address IS NOT DISTINCT FROM NULLIF(c.address, '')
                AND pc.is_emergency_contact = c.is_emergency_contact
            )
          `);
        }

        if (selectedTypes !== null) {
          transactionQueries.push(sql`
            DELETE FROM people_person_types
            WHERE organization_id = ${auth.organizationId}
              AND person_id = ${id}
              AND (
                SELECT COUNT(*)
                FROM organization_person_types
                WHERE organization_id = ${auth.organizationId}
                  AND id = ANY(${selectedTypeIds}::uuid[])
                  AND is_active = TRUE
              ) = ${selectedTypeIds.length}
          `);

          const primaryPersonTypeId = body.primary_person_type_id;

          for (const type of selectedTypes) {
            transactionQueries.push(sql`
              INSERT INTO people_person_types (
                organization_id,
                person_id,
                person_type_id,
                is_primary
              )
              SELECT
                ${auth.organizationId},
                ${id},
                ${type.id},
                ${type.id.toLowerCase() === primaryPersonTypeId.toLowerCase()}
              WHERE EXISTS (
                SELECT 1
                FROM people
                WHERE id = ${id}
                  AND organization_id = ${auth.organizationId}
              )
              AND (
                SELECT COUNT(*)
                FROM organization_person_types
                WHERE organization_id = ${auth.organizationId}
                  AND id = ANY(${selectedTypeIds}::uuid[])
                  AND is_active = TRUE
              ) = ${selectedTypeIds.length}
            `);
          }
        }
        try {
          await sql.transaction(transactionQueries);

          const updatedRows = await sql`
            SELECT
              p.*,
              COALESCE(primary_type.display_name, p.person_type)
                AS primary_person_type,
              COALESCE(type_data.person_types, '[]'::json)
                AS person_types,
              COALESCE(contact_data.contacts, '[]'::json)
                AS contacts
            FROM people p

            LEFT JOIN LATERAL (
              SELECT opt.display_name
              FROM people_person_types ppt
              INNER JOIN organization_person_types opt
                ON opt.id = ppt.person_type_id
               AND opt.organization_id = ppt.organization_id
              WHERE ppt.organization_id = p.organization_id
                AND ppt.person_id = p.id
                AND ppt.is_primary = TRUE
              LIMIT 1
            ) primary_type ON TRUE

            LEFT JOIN LATERAL (
              SELECT json_agg(
                json_build_object(
                  'id', opt.id,
                  'type_key', opt.type_key,
                  'display_name', opt.display_name,
                  'is_primary', ppt.is_primary,
                  'is_active', opt.is_active
                )
                ORDER BY
                  ppt.is_primary DESC,
                  opt.sort_order ASC,
                  opt.display_name ASC
              ) AS person_types
              FROM people_person_types ppt
              INNER JOIN organization_person_types opt
                ON opt.id = ppt.person_type_id
               AND opt.organization_id = ppt.organization_id
              WHERE ppt.organization_id = p.organization_id
                AND ppt.person_id = p.id
            ) type_data ON TRUE

            LEFT JOIN LATERAL (
              SELECT json_agg(
                json_build_object(
                  'contact_type', pc.contact_type,
                  'full_name', pc.full_name,
                  'relationship', pc.relationship,
                  'phone', pc.phone,
                  'alternative_phone', pc.alternative_phone,
                  'email', pc.email,
                  'address', pc.address,
                  'is_emergency_contact', pc.is_emergency_contact
                )
                ORDER BY
                  CASE pc.contact_type
                    WHEN 'parent_guardian_1' THEN 1
                    WHEN 'parent_guardian_2' THEN 2
                    ELSE 3
                  END
              ) AS contacts
              FROM people_contacts pc
              WHERE pc.organization_id = p.organization_id
                AND pc.person_id = p.id
                AND pc.is_active = TRUE
            ) contact_data ON TRUE

            WHERE p.id = ${id}
              AND p.organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (updatedRows.length === 0) {
            return json({ error: "Person not found" }, 404);
          }

          if (selectedTypes !== null) {
            const returnedTypeIds = new Set(
              (updatedRows[0].person_types || [])
                .map(type => String(type.id).toLowerCase())
            );

            const expectedTypeIds = selectedTypeIds.map(
              typeId => typeId.toLowerCase()
            );

            if (
              returnedTypeIds.size !== expectedTypeIds.length ||
              expectedTypeIds.some(typeId => !returnedTypeIds.has(typeId))
            ) {
              return json({
                error: "One or more selected person types became inactive. Refresh and try again."
              }, 409);
            }
          }

          await broadcastRealtime(auth.organizationId, { resource: "people", action: "updated", recordId: String(id) });
          return json(updatedRows[0]);

        } catch (error) {
          if (error?.code === "23505") {
            return json({
              error: "This reference number already exists in this organisation"
            }, 409);
          }

          throw error;
        }
      }

      // PEOPLE - SAFE DEACTIVATION
      // ============================================================

      if (
        peopleIdMatch &&
        request.method === "DELETE"
      ) {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        const id = peopleIdMatch[1];

        if (!peopleUuidRegex.test(id)) {
          return json({ error: "Invalid person ID" }, 400);
        }

        const result = await sql`
          UPDATE people
          SET
            status = 'Inactive',
            updated_at = NOW()
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
          RETURNING id, entity_kind, organization_name, first_name, last_name, status
        `;

        if (result.length === 0) {
          return json({ error: "Person not found" }, 404);
        }

        await broadcastRealtime(auth.organizationId, { resource: "people", action: "deactivated", recordId: String(id) });
        return json({
          success: true,
          message: "Person deactivated. Historical records preserved.",
          person: result[0]
        });
      }
      // ============================================================
      // CUSTOMERS - GET
      // ============================================================

      if (
        path === "/api/customers" &&
        request.method === "GET"
      ) {

        const permission = await requirePermission("customers.view");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const rows = await sql`
          SELECT
            id,
            name,
            email,
            phone,
            created_at
          FROM customers
          WHERE organization_id = ${auth.organizationId}
          ORDER BY created_at DESC
        `;

        return json(rows);
      }

      // ============================================================
      // CUSTOMERS - POST
      // ============================================================

      if (
        path === "/api/customers" &&
        request.method === "POST"
      ) {

        const permission = await requirePermission("customers.create");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const body = await request.json();

        const result = await sql`
          INSERT INTO customers (
            organization_id,
            name,
            email,
            phone
          )
          VALUES (
            ${auth.organizationId},
            ${body.name || "Unnamed"},
            ${body.email || null},
            ${body.phone || null}
          )
          RETURNING *
        `;

        return json(
          result[0],
          201
        );
      }

      const customerIdMatch = path.match(
        /^\/api\/customers\/([^/]+)$/
      );

      // ============================================================
      // CUSTOMERS - PUT
      // ============================================================

      if (
        customerIdMatch &&
        request.method === "PUT"
      ) {

        const permission = await requirePermission("customers.update");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const id = customerIdMatch[1];

        const body = await request.json();

        const result = await sql`
          UPDATE customers
          SET
            name = COALESCE(
              ${body.name ?? null},
              name
            ),

            email = COALESCE(
              ${body.email ?? null},
              email
            ),

            phone = COALESCE(
              ${body.phone ?? null},
              phone
            )

          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}

          RETURNING *
        `;

        if (result.length === 0) {
          return json(
            { error: "Customer not found" },
            404
          );
        }

        return json(result[0]);
      }

      // ============================================================
      // CUSTOMERS - DELETE
      // ============================================================

      if (
        customerIdMatch &&
        request.method === "DELETE"
      ) {

        const permission = await requirePermission("customers.delete");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const id = customerIdMatch[1];

        await sql`
          DELETE FROM customers
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
        `;

        return json({
          success: true,
        });
      }

      // ============================================================
      // ============================================================
      // MATERIAL ISSUANCE - GET LIST
      // ============================================================

      if (
        path === "/api/material-issuances" &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("material_issuances.view");
        if (permission.error) return permission.error;

        const auth = permission.auth;

        const result = await sql`
          SELECT
            mi.id,
            mi.reference_number,
            mi.recipient_person_id,
            mi.purpose,
            mi.assignment_reference,
            mi.issue_date,
            mi.status,
            mi.created_by,
            mi.approved_by,
            mi.approved_at,
            mi.issued_by,
            mi.issued_at,
            mi.recipient_acknowledged,
            mi.recipient_acknowledged_at,
            mi.closed_by,
            mi.closed_at,
            mi.closure_reason,
            mi.created_at,
            mi.updated_at,
            p.first_name,
            p.last_name,
            p.reference_number AS recipient_reference_number,
            (
              SELECT COUNT(*)::integer
              FROM material_issuance_items mii
              WHERE mii.organization_id = mi.organization_id
                AND mii.issuance_id = mi.id
            ) AS item_count
          FROM material_issuances mi
          JOIN people p
            ON p.id = mi.recipient_person_id
           AND p.organization_id = mi.organization_id
          WHERE mi.organization_id = ${auth.organizationId}
          ORDER BY mi.created_at DESC
          LIMIT 200
        `;

        return json({
          success: true,
          issuances: result,
          count: result.length
        });
      }

      // ============================================================
      // MATERIAL ISSUANCE - GET DETAIL
      // ============================================================

      const materialIssuanceIdMatch = path.match(
        /^\/api\/material-issuances\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i
      );

      if (
        materialIssuanceIdMatch &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("material_issuances.view");
        if (permission.error) return permission.error;

        const auth = permission.auth;
        const issuanceId = materialIssuanceIdMatch[1];

        const issuanceResult = await sql`
          SELECT
            mi.*,
            p.first_name,
            p.last_name,
            p.reference_number AS recipient_reference_number,
            p.status AS recipient_status,
            p.entity_kind AS recipient_entity_kind
          FROM material_issuances mi
          JOIN people p
            ON p.id = mi.recipient_person_id
           AND p.organization_id = mi.organization_id
          WHERE mi.id = ${issuanceId}
            AND mi.organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (issuanceResult.length === 0) {
          return json({ error: "Material issuance not found" }, 404);
        }

        const items = await sql`
          SELECT
            mii.*,
            pr.name AS product_name,
            pr.category AS product_category,
            pr.item_type AS product_item_type,
            pr.item_category AS product_item_category
          FROM material_issuance_items mii
          JOIN products pr
            ON pr.id = mii.product_id
           AND pr.organization_id = mii.organization_id
          WHERE mii.organization_id = ${auth.organizationId}
            AND mii.issuance_id = ${issuanceId}
          ORDER BY mii.created_at ASC
        `;

        const returns = await sql`
          SELECT
            mr.*,
            COALESCE(
              (
                SELECT jsonb_agg(to_jsonb(mri) ORDER BY mri.created_at ASC)
                FROM material_return_items mri
                WHERE mri.organization_id = mr.organization_id
                  AND mri.return_id = mr.id
                  AND mri.issuance_id = mr.issuance_id
              ),
              '[]'::jsonb
            ) AS items
          FROM material_returns mr
          WHERE mr.organization_id = ${auth.organizationId}
            AND mr.issuance_id = ${issuanceId}
          ORDER BY mr.created_at ASC
        `;

        const auditLogs = await sql`
          SELECT *
          FROM material_issuance_audit_logs
          WHERE organization_id = ${auth.organizationId}
            AND issuance_id = ${issuanceId}
          ORDER BY performed_at ASC
        `;

        return json({
          success: true,
          issuance: issuanceResult[0],
          items,
          returns,
          audit_logs: auditLogs
        });
      }

      // ============================================================
      // MATERIAL ISSUANCE - CREATE DRAFT
      // ============================================================

      if (
        path === "/api/material-issuances" &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("material_issuances.create");
        if (permission.error) return permission.error;

        const auth = permission.auth;
        const body = await request.json();

        const recipientPersonId = String(
          body.recipient_person_id || ""
        ).trim();

        const purpose = String(body.purpose || "").trim();

        const assignmentReference =
          body.assignment_reference == null
            ? null
            : String(body.assignment_reference).trim() || null;

        const issueDate =
          body.issue_date == null
            ? null
            : String(body.issue_date).trim();

        const uuidPattern =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

        if (!uuidPattern.test(recipientPersonId)) {
          return json({ error: "A valid recipient person ID is required" }, 400);
        }

        if (!purpose || purpose.length > 5000) {
          return json({ error: "Purpose is required and must not exceed 5000 characters" }, 400);
        }

        if (
          assignmentReference !== null &&
          assignmentReference.length > 1000
        ) {
          return json({ error: "Assignment reference is too long" }, 400);
        }

        if (
          issueDate !== null &&
          !/^\d{4}-\d{2}-\d{2}$/.test(issueDate)
        ) {
          return json({ error: "Issue date must use YYYY-MM-DD format" }, 400);
        }

        if (
          !Array.isArray(body.items) ||
          body.items.length === 0 ||
          body.items.length > 100
        ) {
          return json({ error: "Provide between 1 and 100 material lines" }, 400);
        }

        const recipientResult = await sql`
          SELECT id
          FROM people
          WHERE id = ${recipientPersonId}
            AND organization_id = ${auth.organizationId}
            AND entity_kind = 'Individual'
            AND LOWER(status) = 'active'
          LIMIT 1
        `;

        if (recipientResult.length === 0) {
          return json({
            error: "Recipient must be an active Individual in this organization"
          }, 400);
        }

        const seenProducts = new Set();
        const normalizedItems = [];

        for (let index = 0; index < body.items.length; index++) {
          const item = body.items[index];

          if (!item || typeof item !== "object" || Array.isArray(item)) {
            return json({ error: `Invalid material line ${index + 1}` }, 400);
          }

          const productId = String(item.product_id || "").trim();

          if (!uuidPattern.test(productId)) {
            return json({ error: `Material line ${index + 1} requires a valid product ID` }, 400);
          }

          if (seenProducts.has(productId)) {
            return json({
              error: `Product ${productId} appears more than once. Combine its quantity into one line.`
            }, 400);
          }

          seenProducts.add(productId);

          const materialType = String(item.material_type || "").trim().toLowerCase();

          if (!["consumable", "reusable", "mixed"].includes(materialType)) {
            return json({
              error: `Material line ${index + 1} must specify consumable, reusable or mixed`
            }, 400);
          }

          const returnExpected =
            item.return_expected === undefined
              ? materialType === "reusable"
              : item.return_expected;

          if (typeof returnExpected !== "boolean") {
            return json({
              error: `Material line ${index + 1} return_expected must be true or false`
            }, 400);
          }

          const expectedReturnDate =
            item.expected_return_date == null || item.expected_return_date === ""
              ? null
              : String(item.expected_return_date).trim();

          const parsedReturnDate = expectedReturnDate
            ? new Date(`${expectedReturnDate}T00:00:00.000Z`)
            : null;

          if (
            expectedReturnDate !== null &&
            (
              !/^\d{4}-\d{2}-\d{2}$/.test(expectedReturnDate) ||
              Number.isNaN(parsedReturnDate.getTime()) ||
              parsedReturnDate.toISOString().slice(0, 10) !== expectedReturnDate
            )
          ) {
            return json({
              error: `Material line ${index + 1} expected return date is invalid`
            }, 400);
          }

          if (returnExpected && !expectedReturnDate) {
            return json({
              error: `Material line ${index + 1} requires an expected return date`
            }, 400);
          }

          if (!returnExpected && expectedReturnDate) {
            return json({
              error: `Material line ${index + 1} cannot have an expected return date when return is not expected`
            }, 400);
          }

          const quantity = Number(item.quantity_issued);

          if (
            !Number.isSafeInteger(quantity) ||
            quantity <= 0
          ) {
            return json({
              error: `Material line ${index + 1} quantity must be a positive whole number`
            }, 400);
          }

          const unit = String(item.unit || "").trim();

          if (!unit || unit.length > 50) {
            return json({
              error: `Material line ${index + 1} requires a unit of up to 50 characters`
            }, 400);
          }

          const conditionAtIssue =
            item.condition_at_issue == null
              ? null
              : String(item.condition_at_issue).trim() || null;

          const notes =
            item.notes == null
              ? null
              : String(item.notes).trim() || null;

          if (
            conditionAtIssue !== null &&
            conditionAtIssue.length > 50
          ) {
            return json({
              error: `Material line ${index + 1} condition must not exceed 50 characters`
            }, 400);
          }

          if (notes !== null && notes.length > 5000) {
            return json({
              error: `Material line ${index + 1} notes must not exceed 5000 characters`
            }, 400);
          }

          const productResult = await sql`
            SELECT id, item_type
            FROM products
            WHERE id = ${productId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (productResult.length === 0) {
            return json({
              error: `Product on material line ${index + 1} was not found in this organization`
            }, 400);
          }

          if (
            String(productResult[0].item_type || "").trim().toLowerCase() === "service"
          ) {
            return json({
              error: `Product on material line ${index + 1} is classified as a Service and cannot be issued as material`
            }, 400);
          }

          normalizedItems.push({
            product_id: productId,
            material_type: materialType,
            quantity_issued: quantity,
            unit,
            condition_at_issue: conditionAtIssue,
            notes,
            return_expected: returnExpected,
            expected_return_date: expectedReturnDate
          });
        }

        const referenceDate = new Date().toISOString().slice(0, 10).replace(/-/g, "");
        const referenceNumber =
          `MI-${referenceDate}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

        const itemsJson = JSON.stringify(normalizedItems);

        const inserted = await sql`
          WITH inserted_issuance AS (
            INSERT INTO material_issuances (
              organization_id,
              reference_number,
              recipient_person_id,
              purpose,
              assignment_reference,
              issue_date,
              status,
              created_by
            )
            VALUES (
              ${auth.organizationId},
              ${referenceNumber},
              ${recipientPersonId},
              ${purpose},
              ${assignmentReference},
              COALESCE(${issueDate}::date, CURRENT_DATE),
              'draft',
              ${auth.user.id}
            )
            RETURNING *
          ),
          inserted_items AS (
            INSERT INTO material_issuance_items (
              organization_id,
              issuance_id,
              product_id,
              material_type,
              quantity_issued,
              quantity_consumed,
              unit,
              condition_at_issue,
              notes,
              return_expected,
              expected_return_date
            )
            SELECT
              i.organization_id,
              i.id,
              item.product_id,
              item.material_type,
              item.quantity_issued,
              0,
              item.unit,
              item.condition_at_issue,
              item.notes,
              item.return_expected,
              item.expected_return_date
            FROM inserted_issuance i
            CROSS JOIN jsonb_to_recordset(${itemsJson}::jsonb) AS item(
              product_id uuid,
              material_type varchar(20),
              quantity_issued numeric(14,3),
              unit varchar(50),
              condition_at_issue varchar(50),
              notes text,
              return_expected boolean,
              expected_return_date date
            )
            RETURNING *
          ),
          inserted_audit AS (
            INSERT INTO material_issuance_audit_logs (
              organization_id,
              issuance_id,
              action,
              previous_values,
              new_values,
              reason,
              performed_by
            )
            SELECT
              i.organization_id,
              i.id,
              'created',
              NULL,
              jsonb_build_object(
                'reference_number', i.reference_number,
                'recipient_person_id', i.recipient_person_id,
                'purpose', i.purpose,
                'assignment_reference', i.assignment_reference,
                'issue_date', i.issue_date,
                'status', i.status,
                'items', item_data.items
              ),
              'Draft material issuance created',
              i.created_by
            FROM inserted_issuance i
            CROSS JOIN (
              SELECT jsonb_agg(to_jsonb(ii)) AS items
              FROM inserted_items ii
            ) item_data
            RETURNING id
          )
          SELECT
            i.id,
            i.reference_number,
            i.status,
            i.created_at,
            (SELECT COUNT(*)::integer FROM inserted_items) AS item_count,
            (SELECT COUNT(*)::integer FROM inserted_audit) AS audit_count
          FROM inserted_issuance i
        `;

        if (inserted.length === 0 || Number(inserted[0].audit_count) !== 1) {
          return json({ error: "Unable to create the material issuance draft" }, 500);
        }

        return json({
          success: true,
          message: "Material issuance draft created",
          issuance: inserted[0]
        }, 201);
      }
      // ============================================================
      // MATERIAL ISSUANCE - SUBMIT
      // ============================================================


      const materialIssuanceSubmitMatch = path.match(
        /^\/api\/material-issuances\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/submit$/i
      );

      if (
        materialIssuanceSubmitMatch &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("material_issuances.create");
        if (permission.error) return permission.error;

        const auth = permission.auth;
        const issuanceId = materialIssuanceSubmitMatch[1];

        const result = await sql`
          WITH transitioned AS (
            UPDATE material_issuances
            SET
              status = 'pending_approval',
              updated_at = now()
            WHERE id = ${issuanceId}
              AND organization_id = ${auth.organizationId}
              AND status = 'draft'
            RETURNING
              id,
              organization_id,
              reference_number,
              status,
              updated_at
          ),
          audit AS (
            INSERT INTO material_issuance_audit_logs (
              organization_id,
              issuance_id,
              action,
              previous_values,
              new_values,
              reason,
              performed_by
            )
            SELECT
              t.organization_id,
              t.id,
              'submitted',
              jsonb_build_object('status', 'draft'),
              jsonb_build_object('status', t.status),
              'Material issuance submitted for approval',
              ${auth.user.id}
            FROM transitioned t
            RETURNING id
          )
          SELECT
            t.*,
            (SELECT COUNT(*)::integer FROM audit) AS audit_count
          FROM transitioned t
          CROSS JOIN audit
        `;

        if (result.length === 0) {
          const existing = await sql`
            SELECT id, status
            FROM material_issuances
            WHERE id = ${issuanceId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (existing.length === 0) {
            return json({ error: "Material issuance not found" }, 404);
          }

          return json({
            error: "Only draft material issuances can be submitted",
            current_status: existing[0].status
          }, 409);
        }

        return json({
          success: true,
          message: "Material issuance submitted for approval",
          issuance: result[0]
        });
      }

      // ============================================================
      // MATERIAL ISSUANCE - APPROVE
      // ============================================================

      const materialIssuanceApproveMatch = path.match(
        /^\/api\/material-issuances\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/approve$/i
      );

      if (
        materialIssuanceApproveMatch &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("material_issuances.approve");
        if (permission.error) return permission.error;

        const auth = permission.auth;
        const issuanceId = materialIssuanceApproveMatch[1];

        const result = await sql`
          WITH transitioned AS (
            UPDATE material_issuances
            SET
              status = 'approved',
              approved_by = ${auth.user.id},
              approved_at = now(),
              updated_at = now()
            WHERE id = ${issuanceId}
              AND organization_id = ${auth.organizationId}
              AND status = 'pending_approval'
            RETURNING
              id,
              organization_id,
              reference_number,
              status,
              approved_by,
              approved_at,
              updated_at
          ),
          audit AS (
            INSERT INTO material_issuance_audit_logs (
              organization_id,
              issuance_id,
              action,
              previous_values,
              new_values,
              reason,
              performed_by
            )
            SELECT
              t.organization_id,
              t.id,
              'approved',
              jsonb_build_object('status', 'pending_approval'),
              jsonb_build_object(
                'status', t.status,
                'approved_by', t.approved_by,
                'approved_at', t.approved_at
              ),
              'Material issuance approved',
              ${auth.user.id}
            FROM transitioned t
            RETURNING id
          )
          SELECT
            t.*,
            (SELECT COUNT(*)::integer FROM audit) AS audit_count
          FROM transitioned t
          CROSS JOIN audit
        `;

        if (result.length === 0) {
          const existing = await sql`
            SELECT id, status
            FROM material_issuances
            WHERE id = ${issuanceId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (existing.length === 0) {
            return json({ error: "Material issuance not found" }, 404);
          }

          return json({
            error: "Only pending approval material issuances can be approved",
            current_status: existing[0].status
          }, 409);
        }

        return json({
          success: true,
          message: "Material issuance approved",
          issuance: result[0]
        });
      }
      // ============================================================
      // MATERIAL ISSUANCE - ISSUE
      // ============================================================

      const materialIssuanceIssueMatch = path.match(
        /^\/api\/material-issuances\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/issue$/i
      );

      if (
        materialIssuanceIssueMatch &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("material_issuances.issue");
        if (permission.error) return permission.error;

        const auth = permission.auth;
        const issuanceId = materialIssuanceIssueMatch[1];

        const result = await sql`
          WITH locked_issuance AS MATERIALIZED (
            SELECT
              id,
              organization_id,
              reference_number,
              status
            FROM material_issuances
            WHERE id = ${issuanceId}
              AND organization_id = ${auth.organizationId}
            FOR UPDATE
          ),
          issuance_items AS MATERIALIZED (
            SELECT
              mii.id AS issuance_item_id,
              mii.issuance_id,
              mii.organization_id,
              mii.product_id,
              mii.quantity_issued,
              mii.unit
            FROM material_issuance_items mii
            JOIN locked_issuance li
              ON li.id = mii.issuance_id
             AND li.organization_id = mii.organization_id
            ORDER BY mii.product_id, mii.id
          ),
          locked_products AS MATERIALIZED (
            SELECT
              ii.issuance_item_id,
              ii.issuance_id,
              ii.organization_id,
              ii.product_id,
              ii.quantity_issued,
              ii.unit,
              COALESCE(p.stock, 0)::integer AS stock_before
            FROM issuance_items ii
            JOIN products p
              ON p.id = ii.product_id
             AND p.organization_id = ii.organization_id
            ORDER BY p.id, ii.issuance_item_id
            FOR UPDATE OF p
          ),
          stock_check AS (
            SELECT
              COUNT(ii.issuance_item_id)::integer AS item_count,
              COUNT(lp.issuance_item_id)::integer AS locked_count,
              (
                COUNT(ii.issuance_item_id) -
                COUNT(DISTINCT ii.product_id)
              )::integer AS duplicate_count,
              COUNT(*) FILTER (
                WHERE lp.issuance_item_id IS NOT NULL
                  AND lp.stock_before >= ii.quantity_issued
              )::integer AS sufficient_count
            FROM issuance_items ii
            LEFT JOIN locked_products lp
              ON lp.issuance_item_id = ii.issuance_item_id
          ),
          deducted AS (
            UPDATE products p
            SET stock = lp.stock_before - lp.quantity_issued::integer
            FROM locked_products lp
            CROSS JOIN locked_issuance li
            CROSS JOIN stock_check sc
            WHERE p.id = lp.product_id
              AND p.organization_id = lp.organization_id
              AND li.status = 'approved'
              AND sc.item_count > 0
              AND sc.duplicate_count = 0
              AND sc.locked_count = sc.item_count
              AND sc.sufficient_count = sc.item_count
            RETURNING
              p.id AS product_id,
              lp.issuance_item_id,
              lp.issuance_id,
              lp.organization_id,
              lp.quantity_issued,
              lp.unit,
              lp.stock_before,
              p.stock AS stock_after
          ),
          movements AS (
            INSERT INTO material_stock_movements (
              organization_id,
              product_id,
              issuance_id,
              issuance_item_id,
              movement_type,
              quantity_delta,
              stock_before,
              stock_after,
              reason,
              performed_by
            )
            SELECT
              d.organization_id,
              d.product_id,
              d.issuance_id,
              d.issuance_item_id,
              'issue',
              -d.quantity_issued,
              d.stock_before,
              d.stock_after,
              'Material issuance ' || li.reference_number,
              ${auth.user.id}
            FROM deducted d
            JOIN locked_issuance li
              ON li.id = d.issuance_id
            RETURNING
              id,
              product_id,
              issuance_item_id,
              quantity_delta,
              stock_before,
              stock_after
          ),
          transitioned AS (
            UPDATE material_issuances mi
            SET
              status = 'issued',
              issued_by = ${auth.user.id},
              issued_at = now(),
              updated_at = now()
            FROM locked_issuance li
            CROSS JOIN stock_check sc
            WHERE mi.id = li.id
              AND mi.organization_id = li.organization_id
              AND mi.status = 'approved'
              AND sc.item_count > 0
              AND (
                SELECT COUNT(*)::integer
                FROM movements
              ) = sc.item_count
            RETURNING
              mi.id,
              mi.organization_id,
              mi.reference_number,
              mi.status,
              mi.issued_by,
              mi.issued_at,
              mi.updated_at
          ),
          audit AS (
            INSERT INTO material_issuance_audit_logs (
              organization_id,
              issuance_id,
              action,
              previous_values,
              new_values,
              reason,
              performed_by
            )
            SELECT
              t.organization_id,
              t.id,
              'issued',
              jsonb_build_object('status', 'approved'),
              jsonb_build_object(
                'status', t.status,
                'issued_by', t.issued_by,
                'issued_at', t.issued_at
              ),
              'Approved material quantities issued in full',
              ${auth.user.id}
            FROM transitioned t
            RETURNING id
          )
          SELECT
            CASE
              WHEN t.id IS NOT NULL THEN 'issued'
              WHEN li.status <> 'approved' THEN 'invalid_status'
              WHEN sc.item_count = 0 THEN 'empty_issuance'
              WHEN sc.duplicate_count > 0 THEN 'duplicate_product'
              WHEN sc.locked_count <> sc.item_count THEN 'missing_product'
              WHEN sc.sufficient_count <> sc.item_count THEN 'insufficient_stock'
              ELSE 'transaction_failed'
            END AS outcome,
            li.status AS previous_status,
            sc.item_count,
            sc.locked_count,
            sc.sufficient_count,
            t.id,
            t.reference_number,
            t.status,
            t.issued_by,
            t.issued_at,
            (
              SELECT jsonb_agg(to_jsonb(m))
              FROM movements m
            ) AS movements,
            (
              SELECT COUNT(*)::integer
              FROM audit
            ) AS audit_count
          FROM locked_issuance li
          CROSS JOIN stock_check sc
          LEFT JOIN transitioned t ON TRUE
        `;

        if (result.length === 0) {
          return json({ error: "Material issuance not found" }, 404);
        }

        const issued = result[0];

        if (issued.outcome !== "issued" || Number(issued.audit_count) !== 1) {
          const messages = {
            invalid_status: "Only approved material issuances can be issued",
            empty_issuance: "This material issuance has no items",
            duplicate_product: "The issuance contains duplicate product lines. No stock was deducted.",
            missing_product: "One or more issued products could not be found",
            insufficient_stock: "Insufficient stock for one or more items. No stock was deducted.",
            transaction_failed: "The material issuance could not be completed"
          };

          return json({
            error: messages[issued.outcome] || "Material issuance failed",
            current_status: issued.previous_status,
            item_count: issued.item_count,
            products_found: issued.locked_count,
            products_with_sufficient_stock: issued.sufficient_count
          }, 409);
        }

        return json({
          success: true,
          message: "Material issuance completed successfully",
          issuance: {
            id: issued.id,
            reference_number: issued.reference_number,
            status: issued.status,
            issued_by: issued.issued_by,
            issued_at: issued.issued_at
          },
          stock_movements: issued.movements
        });
      }
      // ============================================================
      // MATERIAL ISSUANCE - RECIPIENT ACKNOWLEDGEMENT
      // ============================================================

      const materialIssuanceAcknowledgeMatch = path.match(
        /^\/api\/material-issuances\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/acknowledge$/i
      );

      if (
        materialIssuanceAcknowledgeMatch &&
        request.method === "POST"
      ) {
        const permission = await requirePermission(
          "material_issuances.acknowledge"
        );
        if (permission.error) return permission.error;

        const auth = permission.auth;
        const issuanceId = materialIssuanceAcknowledgeMatch[1];

        const result = await sql`
          WITH transitioned AS (
            UPDATE material_issuances
            SET
              recipient_acknowledged = TRUE,
              recipient_acknowledged_at = now(),
              updated_at = now()
            WHERE id = ${issuanceId}
              AND organization_id = ${auth.organizationId}
              AND status = 'issued'
              AND recipient_acknowledged = FALSE
            RETURNING
              id,
              organization_id,
              reference_number,
              status,
              recipient_acknowledged,
              recipient_acknowledged_at,
              updated_at
          ),
          audit AS (
            INSERT INTO material_issuance_audit_logs (
              organization_id,
              issuance_id,
              action,
              previous_values,
              new_values,
              reason,
              performed_by
            )
            SELECT
              t.organization_id,
              t.id,
              'recipient_acknowledged',
              jsonb_build_object(
                'recipient_acknowledged', FALSE
              ),
              jsonb_build_object(
                'recipient_acknowledged', TRUE,
                'recipient_acknowledged_at',
                  t.recipient_acknowledged_at
              ),
              'Recipient acknowledgement recorded',
              ${auth.user.id}
            FROM transitioned t
            RETURNING id
          )
          SELECT
            t.id,
            t.reference_number,
            t.status,
            t.recipient_acknowledged,
            t.recipient_acknowledged_at,
            t.updated_at,
            (SELECT COUNT(*)::integer FROM audit) AS audit_count
          FROM transitioned t
        `;

        if (result.length === 0) {
          const existing = await sql`
            SELECT
              id,
              status,
              recipient_acknowledged
            FROM material_issuances
            WHERE id = ${issuanceId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (existing.length === 0) {
            return json(
              { error: "Material issuance not found" },
              404
            );
          }

          if (existing[0].recipient_acknowledged) {
            return json(
              { error: "Recipient acknowledgement has already been recorded" },
              409
            );
          }

          return json({
            error: "Only issued material issuances can be acknowledged",
            current_status: existing[0].status
          }, 409);
        }

        const acknowledged = result[0];

        if (Number(acknowledged.audit_count) !== 1) {
          return json(
            { error: "Acknowledgement audit could not be confirmed" },
            500
          );
        }

        return json({
          success: true,
          message: "Recipient acknowledgement recorded successfully",
          issuance: {
            id: acknowledged.id,
            reference_number: acknowledged.reference_number,
            status: acknowledged.status,
            recipient_acknowledged:
              acknowledged.recipient_acknowledged,
            recipient_acknowledged_at:
              acknowledged.recipient_acknowledged_at
          }
        });
      }
      // ============================================================
      // MATERIAL ISSUANCE - REGISTER RETURN
      // ============================================================

      const materialIssuanceReturnMatch = path.match(
        /^\/api\/material-issuances\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/returns$/i
      );

      if (
        materialIssuanceReturnMatch &&
        request.method === "POST"
      ) {
        const permission = await requirePermission(
          "material_issuances.return"
        );
        if (permission.error) return permission.error;

        const auth = permission.auth;
        const issuanceId = materialIssuanceReturnMatch[1];

        let body;
        try {
          body = await request.json();
        } catch {
          return json(
            { error: "A valid JSON request body is required" },
            400
          );
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "Invalid request body" }, 400);
        }

        if (
          !Array.isArray(body.items) ||
          body.items.length < 1 ||
          body.items.length > 100
        ) {
          return json(
            { error: "Provide between 1 and 100 return items" },
            400
          );
        }

        const returnDateInput =
          body.return_date == null || String(body.return_date).trim() === ""
            ? null
            : String(body.return_date).trim();

        if (returnDateInput) {
          const parsedReturnDate = new Date(`${returnDateInput}T00:00:00Z`);
          if (
            !/^\d{4}-\d{2}-\d{2}$/.test(returnDateInput) ||
            Number.isNaN(parsedReturnDate.getTime()) ||
            parsedReturnDate.toISOString().slice(0, 10) !== returnDateInput
          ) {
            return json({ error: "A valid return_date is required" }, 400);
          }
        }

        const referenceDate =
          returnDateInput || new Date().toISOString().slice(0, 10);

        const seenItemIds = new Set();
        const returnItems = [];

        for (const item of body.items) {
          if (!item || typeof item !== "object" || Array.isArray(item)) {
            return json({ error: "Invalid return item" }, 400);
          }

          const issuanceItemId = String(
            item.issuance_item_id || ""
          ).trim();

          if (
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
              issuanceItemId
            )
          ) {
            return json(
              { error: "Each return item requires a valid issuance_item_id" },
              400
            );
          }

          if (seenItemIds.has(issuanceItemId.toLowerCase())) {
            return json(
              { error: "Duplicate issuance items are not allowed in one return" },
              400
            );
          }
          seenItemIds.add(issuanceItemId.toLowerCase());

          const quantityReturned = Number(item.quantity_returned);

          if (
            !Number.isSafeInteger(quantityReturned) ||
            quantityReturned <= 0
          ) {
            return json(
              { error: "Return quantities must be positive whole numbers" },
              400
            );
          }

          const conditionOnReturn = String(
            item.condition_on_return || ""
          ).trim();

          const reason = String(item.reason || "").trim();

          if (conditionOnReturn.length > 50 || reason.length > 1000) {
            return json(
              { error: "Return condition or reason exceeds the allowed length" },
              400
            );
          }

          returnItems.push({
            issuance_item_id: issuanceItemId,
            quantity_returned: quantityReturned,
            condition_on_return: conditionOnReturn || null,
            reason: reason || null
          });
        }

        const returnReference =
          `MR-${referenceDate.replace(/-/g, "")}-${crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`;

        const result = await sql`
          WITH locked_issuance AS MATERIALIZED (
            SELECT
              id,
              organization_id,
              reference_number,
              status
            FROM material_issuances
            WHERE id = ${issuanceId}
              AND organization_id = ${auth.organizationId}
            FOR UPDATE
          ),
          requested_items AS MATERIALIZED (
            SELECT *
            FROM jsonb_to_recordset(
              ${JSON.stringify(returnItems)}::jsonb
            ) AS ri(
              issuance_item_id uuid,
              quantity_returned numeric,
              condition_on_return text,
              reason text
            )
          ),
          validated_items AS MATERIALIZED (
            SELECT
              ri.issuance_item_id,
              ri.quantity_returned,
              ri.condition_on_return,
              ri.reason,
              mii.quantity_issued,
              mii.return_expected,
              mii.quantity_consumed,
              COALESCE((
                SELECT SUM(mri.quantity_returned)
                FROM material_return_items mri
                JOIN material_returns mr
                  ON mr.id = mri.return_id
                 AND mr.organization_id = mri.organization_id
                 AND mr.issuance_id = mri.issuance_id
                WHERE mri.organization_id = mii.organization_id
                  AND mri.issuance_id = mii.issuance_id
                  AND mri.issuance_item_id = mii.id
                  AND mr.status <> 'cancelled'
              ), 0::numeric) AS previously_returned
            FROM requested_items ri
            CROSS JOIN locked_issuance li
            JOIN material_issuance_items mii
              ON mii.id = ri.issuance_item_id
             AND mii.issuance_id = li.id
             AND mii.organization_id = li.organization_id
          ),
          validation AS (
            SELECT
              (SELECT COUNT(*)::integer FROM requested_items)
                AS requested_count,
              COUNT(*)::integer AS matched_count,
              COUNT(*) FILTER (
                WHERE return_expected IS TRUE
                  AND quantity_returned > 0
                  AND quantity_returned <=
                    quantity_issued - quantity_consumed - previously_returned
              )::integer AS eligible_count,
              COUNT(*) FILTER (
                WHERE return_expected IS NOT TRUE
              )::integer AS not_expected_count
            FROM validated_items
          ),
          inserted_return AS (
            INSERT INTO material_returns (
              organization_id,
              issuance_id,
              return_reference,
              return_date,
              received_by,
              status,
              inspection_notes,
              created_by
            )
            SELECT
              li.organization_id,
              li.id,
              ${returnReference},
              COALESCE(${returnDateInput}::date, CURRENT_DATE),
              ${auth.user.id},
              'received',
              NULL,
              ${auth.user.id}
            FROM locked_issuance li
            CROSS JOIN validation v
            WHERE li.status IN ('issued', 'partially_returned')
              AND v.requested_count = v.matched_count
              AND v.requested_count = v.eligible_count
            RETURNING
              id,
              organization_id,
              issuance_id,
              return_reference,
              return_date,
              received_by,
              status,
              created_at
          ),
          inserted_items AS (
            INSERT INTO material_return_items (
              organization_id,
              return_id,
              issuance_id,
              issuance_item_id,
              quantity_returned,
              condition_on_return,
              disposition,
              reason
            )
            SELECT
              ir.organization_id,
              ir.id,
              ir.issuance_id,
              vi.issuance_item_id,
              vi.quantity_returned,
              vi.condition_on_return,
              'review',
              vi.reason
            FROM inserted_return ir
            CROSS JOIN validated_items vi
            RETURNING id, issuance_item_id, quantity_returned
          ),
          transitioned AS (
            UPDATE material_issuances mi
            SET
              status = 'partially_returned',
              updated_at = now()
            FROM inserted_return ir
            CROSS JOIN validation v
            WHERE mi.id = ir.issuance_id
              AND mi.organization_id = ir.organization_id
              AND (SELECT COUNT(*) FROM inserted_items) =
                  v.requested_count
            RETURNING mi.id, mi.organization_id, mi.status
          ),
          audit AS (
            INSERT INTO material_issuance_audit_logs (
              organization_id,
              issuance_id,
              return_id,
              action,
              previous_values,
              new_values,
              reason,
              performed_by
            )
            SELECT
              ir.organization_id,
              ir.issuance_id,
              ir.id,
              'return_received',
              jsonb_build_object(
                'issuance_status', li.status
              ),
              jsonb_build_object(
                'return_reference', ir.return_reference,
                'return_status', ir.status,
                'item_count', v.requested_count,
                'issuance_status', t.status
              ),
              'Material return registered; inspection pending',
              ${auth.user.id}
            FROM inserted_return ir
            JOIN locked_issuance li ON li.id = ir.issuance_id
            JOIN transitioned t ON t.id = ir.issuance_id
            CROSS JOIN validation v
            RETURNING id
          )
          SELECT
            li.status AS previous_status,
            v.requested_count,
            v.matched_count,
            v.not_expected_count,
            v.eligible_count,
            ir.id AS return_id,
            ir.return_reference,
            ir.return_date,
            ir.status AS return_status,
            ir.received_by,
            ir.created_at,
            t.status AS issuance_status,
            (SELECT COUNT(*)::integer FROM inserted_items)
              AS inserted_item_count,
            (SELECT COUNT(*)::integer FROM audit)
              AS audit_count
          FROM locked_issuance li
          CROSS JOIN validation v
          LEFT JOIN inserted_return ir ON TRUE
          LEFT JOIN transitioned t ON TRUE
        `;

        if (result.length === 0) {
          return json({ error: "Material issuance not found" }, 404);
        }

        const registered = result[0];

        if (!registered.return_id) {
          if (
            !["issued", "partially_returned"].includes(
              registered.previous_status
            )
          ) {
            return json({
              error: "Returns can only be registered against issued material",
              current_status: registered.previous_status
            }, 409);
          }

          if (Number(registered.matched_count) !==
              Number(registered.requested_count)) {
            return json({
              error: "One or more return items do not belong to this issuance"
            }, 400);
          }

          if (Number(registered.not_expected_count) > 0) {
            return json({
              error: "One or more items are not marked as expected to be returned",
              not_returnable_items: registered.not_expected_count
            }, 409);
          }

          return json({
            error: "One or more return quantities exceed the remaining unconsumed quantity issued",
            requested_items: registered.requested_count,
            valid_items: registered.eligible_count
          }, 409);
        }

        if (
          Number(registered.inserted_item_count) !==
            Number(registered.requested_count) ||
          Number(registered.audit_count) !== 1
        ) {
          return json(
            { error: "Return registration could not be fully confirmed" },
            500
          );
        }

        return json({
          success: true,
          message: "Material return registered; inspection is pending",
          return: {
            id: registered.return_id,
            reference_number: registered.return_reference,
            return_date: registered.return_date,
            status: registered.return_status,
            received_by: registered.received_by,
            created_at: registered.created_at,
            item_count: registered.inserted_item_count
          },
          issuance: {
            status: registered.issuance_status
          },
          stock_updated: false
        });
      }
      // ============================================================
      // MATERIAL ISSUANCE - INSPECT RETURN ITEMS
      // ============================================================

      const materialReturnInspectMatch = path.match(
        /^\/api\/material-issuances\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/returns\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/inspect$/i
      );

      if (
        materialReturnInspectMatch &&
        request.method === "POST"
      ) {
        const permission = await requirePermission(
          "material_issuances.inspect_returns"
        );
        if (permission.error) return permission.error;

        const auth = permission.auth;
        const issuanceId = materialReturnInspectMatch[1];
        const returnId = materialReturnInspectMatch[2];

        let body;
        try {
          body = await request.json();
        } catch {
          return json(
            { error: "A valid JSON request body is required" },
            400
          );
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "Invalid request body" }, 400);
        }

        if (
          !Array.isArray(body.items) ||
          body.items.length < 1 ||
          body.items.length > 100
        ) {
          return json(
            { error: "Provide between 1 and 100 return items to inspect" },
            400
          );
        }

        const auditReason = String(body.reason || "").trim();

        if (auditReason.length > 1000) {
          return json(
            { error: "Inspection reason cannot exceed 1000 characters" },
            400
          );
        }

        const allowedDispositions = new Set([
          "restock",
          "repair",
          "quarantine",
          "write_off"
        ]);

        const seenReturnItemIds = new Set();
        const inspectionItems = [];

        for (const item of body.items) {
          if (!item || typeof item !== "object" || Array.isArray(item)) {
            return json({ error: "Invalid inspection item" }, 400);
          }

          const returnItemId = String(
            item.return_item_id || ""
          ).trim();

          if (
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
              returnItemId
            )
          ) {
            return json(
              { error: "Each inspection item requires a valid return_item_id" },
              400
            );
          }

          if (seenReturnItemIds.has(returnItemId.toLowerCase())) {
            return json(
              { error: "Duplicate return items are not allowed in one inspection" },
              400
            );
          }
          seenReturnItemIds.add(returnItemId.toLowerCase());

          const disposition = String(
            item.disposition || ""
          ).trim().toLowerCase();

          if (!allowedDispositions.has(disposition)) {
            return json(
              {
                error: "Disposition must be restock, repair, quarantine or write_off"
              },
              400
            );
          }

          const inspectionNotes = String(
            item.inspection_notes || ""
          ).trim();

          if (inspectionNotes.length > 2000) {
            return json(
              { error: "Inspection notes cannot exceed 2000 characters" },
              400
            );
          }

          inspectionItems.push({
            return_item_id: returnItemId,
            disposition,
            inspection_notes: inspectionNotes || null
          });
        }

        const result = await sql`
          WITH locked_return AS MATERIALIZED (
            SELECT
              id,
              organization_id,
              issuance_id,
              return_reference,
              status
            FROM material_returns
            WHERE id = ${returnId}
              AND issuance_id = ${issuanceId}
              AND organization_id = ${auth.organizationId}
            FOR UPDATE
          ),
          requested_inspections AS MATERIALIZED (
            SELECT *
            FROM jsonb_to_recordset(
              ${JSON.stringify(inspectionItems)}::jsonb
            ) AS ri(
              return_item_id uuid,
              disposition text,
              inspection_notes text
            )
          ),
          locked_items AS MATERIALIZED (
            SELECT
              mri.id AS return_item_id,
              mri.organization_id,
              mri.return_id,
              mri.issuance_id,
              mri.issuance_item_id,
              mri.quantity_returned,
              mri.disposition AS previous_disposition,
              mri.inspected_at,
              mii.product_id
            FROM locked_return lr
            JOIN material_return_items mri
              ON mri.return_id = lr.id
             AND mri.issuance_id = lr.issuance_id
             AND mri.organization_id = lr.organization_id
            JOIN material_issuance_items mii
              ON mii.id = mri.issuance_item_id
             AND mii.issuance_id = mri.issuance_id
             AND mii.organization_id = mri.organization_id
            ORDER BY mii.product_id, mri.id
            FOR UPDATE OF mri
          ),
          validation AS (
            SELECT
              (SELECT COUNT(*)::integer FROM requested_inspections)
                AS requested_count,
              COUNT(*) FILTER (
                WHERE li.return_item_id IS NOT NULL
              )::integer AS matched_count,
              COUNT(*) FILTER (
                WHERE li.return_item_id IS NOT NULL
                  AND li.inspected_at IS NULL
                  AND li.previous_disposition = 'review'
              )::integer AS eligible_count
            FROM requested_inspections ri
            LEFT JOIN locked_items li
              ON li.return_item_id = ri.return_item_id
          ),
          locked_products AS MATERIALIZED (
            SELECT
              p.id AS product_id,
              COALESCE(p.stock, 0)::integer AS stock_before
            FROM locked_return lr
            JOIN locked_items li ON TRUE
            JOIN requested_inspections ri
              ON ri.return_item_id = li.return_item_id
             AND ri.disposition = 'restock'
            JOIN products p
              ON p.id = li.product_id
             AND p.organization_id = lr.organization_id
            ORDER BY p.id
            FOR UPDATE OF p
          ),
          stock_plan AS MATERIALIZED (
            SELECT
              li.product_id,
              SUM(li.quantity_returned)::bigint AS quantity_to_restock
            FROM locked_items li
            JOIN requested_inspections ri
              ON ri.return_item_id = li.return_item_id
             AND ri.disposition = 'restock'
            GROUP BY li.product_id
          ),
          stock_check AS (
            SELECT
              (
                SELECT COUNT(*)::integer
                FROM requested_inspections
                WHERE disposition = 'restock'
              ) AS restock_count,
              (
                SELECT COUNT(*)::integer
                FROM locked_products
              ) AS matched_product_count,
              (
                SELECT COUNT(*)::integer
                FROM (
                  SELECT product_id
                  FROM locked_items li
                  JOIN requested_inspections ri
                    ON ri.return_item_id = li.return_item_id
                   AND ri.disposition = 'restock'
                  GROUP BY product_id
                  HAVING COUNT(*) > 1
                ) duplicates
              ) AS duplicate_product_count,
              (
                SELECT COUNT(*)::integer
                FROM stock_plan sp
                JOIN locked_products lp
                  ON lp.product_id = sp.product_id
                WHERE lp.stock_before::bigint
                      + sp.quantity_to_restock > 2147483647
              ) AS overflow_count
          ),
          stock_updates AS (
            UPDATE products p
            SET stock =
              COALESCE(p.stock, 0) + sp.quantity_to_restock
            FROM stock_plan sp
            JOIN locked_products lp
              ON lp.product_id = sp.product_id
            CROSS JOIN validation v
            CROSS JOIN stock_check sc
            WHERE p.id = sp.product_id
              AND p.organization_id = ${auth.organizationId}
              AND v.requested_count = v.matched_count
              AND v.requested_count = v.eligible_count
              AND sc.restock_count = sc.matched_product_count
              AND sc.duplicate_product_count = 0
              AND sc.overflow_count = 0
            RETURNING
              p.id AS product_id,
              lp.stock_before,
              p.stock AS stock_after
          ),
          stock_update_gate AS MATERIALIZED (
            SELECT COUNT(*)::integer AS stock_update_count
            FROM stock_updates
          ),
          updated_items AS (
            UPDATE material_return_items mri
            SET
              disposition = ri.disposition,
              inspection_notes = ri.inspection_notes,
              inspected_by = ${auth.user.id},
              inspected_at = now()
            FROM requested_inspections ri
            JOIN locked_items li
              ON li.return_item_id = ri.return_item_id
            CROSS JOIN validation v
            CROSS JOIN stock_check sc
            CROSS JOIN stock_update_gate sug
            CROSS JOIN locked_return lr
            WHERE mri.id = ri.return_item_id
              AND mri.return_id = lr.id
              AND mri.organization_id = lr.organization_id
              AND lr.status IN ('received', 'under_inspection')
              AND li.inspected_at IS NULL
              AND li.previous_disposition = 'review'
              AND v.requested_count = v.matched_count
              AND v.requested_count = v.eligible_count
              AND sc.restock_count = sc.matched_product_count
              AND sc.duplicate_product_count = 0
              AND sc.overflow_count = 0
              AND sug.stock_update_count = sc.restock_count
            RETURNING
              mri.id,
              mri.organization_id,
              mri.return_id,
              mri.issuance_id,
              mri.issuance_item_id,
              mri.quantity_returned,
              mri.disposition
          ),
          movements AS (
            INSERT INTO material_stock_movements (
              organization_id,
              product_id,
              return_id,
              return_item_id,
              movement_type,
              quantity_delta,
              stock_before,
              stock_after,
              reason,
              performed_by
            )
            SELECT
              ui.organization_id,
              li.product_id,
              ui.return_id,
              ui.id,
              'return',
              ui.quantity_returned,
              su.stock_before,
              su.stock_after,
              'Inspected material return ' || lr.return_reference,
              ${auth.user.id}
            FROM updated_items ui
            JOIN locked_items li
              ON li.return_item_id = ui.id
            JOIN stock_updates su
              ON su.product_id = li.product_id
            JOIN locked_return lr
              ON lr.id = ui.return_id
            WHERE ui.disposition = 'restock'
            RETURNING id, return_item_id
          ),
          completion AS (
            SELECT
              COUNT(*)::integer AS total_item_count,
              (
                SELECT COUNT(*)::integer
                FROM locked_items
                WHERE inspected_at IS NOT NULL
              ) +
              (SELECT COUNT(*)::integer FROM updated_items)
                AS inspected_item_count
            FROM locked_items
          ),
          transitioned AS (
            UPDATE material_returns mr
            SET
              status = CASE
                WHEN c.inspected_item_count = c.total_item_count
                  THEN 'accepted'
                ELSE 'under_inspection'
              END,
              inspected_by = CASE
                WHEN c.inspected_item_count = c.total_item_count
                  THEN ${auth.user.id}
                ELSE mr.inspected_by
              END,
              inspected_at = CASE
                WHEN c.inspected_item_count = c.total_item_count
                  THEN now()
                ELSE mr.inspected_at
              END,
              updated_at = now()
            FROM locked_return lr
            CROSS JOIN validation v
            CROSS JOIN stock_check sc
            CROSS JOIN completion c
            WHERE mr.id = lr.id
              AND mr.organization_id = lr.organization_id
              AND mr.status IN ('received', 'under_inspection')
              AND v.requested_count = v.matched_count
              AND v.requested_count = v.eligible_count
              AND sc.restock_count = sc.matched_product_count
              AND sc.duplicate_product_count = 0
              AND v.requested_count = (
                SELECT COUNT(*) FROM updated_items
              )
              AND sc.restock_count = (
                SELECT COUNT(*) FROM movements
              )
              AND (
                SELECT COUNT(*) FROM stock_updates
              ) = sc.restock_count
            RETURNING
              mr.id,
              mr.issuance_id,
              mr.organization_id,
              mr.status,
              mr.inspected_by,
              mr.inspected_at
          ),
          audit AS (
            INSERT INTO material_issuance_audit_logs (
              organization_id,
              issuance_id,
              return_id,
              action,
              previous_values,
              new_values,
              reason,
              performed_by
            )
            SELECT
              t.organization_id,
              t.issuance_id,
              t.id,
              'return_inspection_recorded',
              jsonb_build_object(
                'return_status', lr.status
              ),
              jsonb_build_object(
                'return_status', t.status,
                'inspected_item_count',
                  (SELECT COUNT(*) FROM updated_items),
                'restock_item_count',
                  (SELECT COUNT(*) FROM updated_items
                   WHERE disposition = 'restock'),
                'stock_movement_count',
                  (SELECT COUNT(*) FROM movements)
              ),
              COALESCE(
                NULLIF(${auditReason}, ''),
                'Material return items inspected'
              ),
              ${auth.user.id}
            FROM transitioned t
            JOIN locked_return lr ON lr.id = t.id
            RETURNING id
          )
          SELECT
            lr.status AS previous_status,
            lr.return_reference,
            v.requested_count,
            v.matched_count,
            v.eligible_count,
            sc.restock_count,
            sc.matched_product_count,
            sc.duplicate_product_count,
            sc.overflow_count,
            (SELECT COUNT(*)::integer FROM updated_items)
              AS updated_item_count,
            (SELECT COUNT(*)::integer FROM stock_updates)
              AS stock_update_count,
            (SELECT COUNT(*)::integer FROM movements)
              AS movement_count,
            c.total_item_count,
            c.inspected_item_count,
            t.status AS return_status,
            t.inspected_at,
            (SELECT COUNT(*)::integer FROM audit) AS audit_count
          FROM locked_return lr
          CROSS JOIN validation v
          CROSS JOIN stock_check sc
          CROSS JOIN completion c
          LEFT JOIN transitioned t ON t.id = lr.id
        `;

        if (result.length === 0) {
          return json({ error: "Material return not found" }, 404);
        }

        const inspected = result[0];

        if (
          !["received", "under_inspection"].includes(
            inspected.previous_status
          )
        ) {
          return json({
            error: "This return is not open for inspection",
            current_status: inspected.previous_status
          }, 409);
        }

        if (
          Number(inspected.matched_count) !==
          Number(inspected.requested_count)
        ) {
          return json({
            error: "One or more return items do not belong to this return"
          }, 400);
        }

        if (
          Number(inspected.eligible_count) !==
          Number(inspected.requested_count)
        ) {
          return json({
            error: "One or more return items have already been inspected or are not awaiting inspection"
          }, 409);
        }

        if (
          Number(inspected.restock_count) !==
          Number(inspected.matched_product_count)
        ) {
          return json({
            error: "A product required for restocking could not be found. No inspection was recorded."
          }, 409);
        }

        if (Number(inspected.overflow_count) > 0) {
          return json({
            error: "Restocking would exceed the product stock limit. No inspection or stock changes were recorded."
          }, 409);
        }
        if (Number(inspected.duplicate_product_count) > 0) {
          return json({
            error: "The inspection contains duplicate product restock lines. Submit those lines separately."
          }, 409);
        }

        if (
          Number(inspected.updated_item_count) !==
            Number(inspected.requested_count) ||
          Number(inspected.stock_update_count) !==
            Number(inspected.restock_count) ||
          Number(inspected.movement_count) !==
            Number(inspected.restock_count) ||
          Number(inspected.audit_count) !== 1 ||
          !inspected.return_status
        ) {
          return json({
            error: "Inspection could not be fully confirmed. Review the return before retrying."
          }, 500);
        }

        return json({
          success: true,
          message: inspected.return_status === "accepted"
            ? "All return items have been inspected"
            : "Return inspection recorded; other items remain pending",
          return: {
            id: returnId,
            reference_number: inspected.return_reference,
            status: inspected.return_status,
            total_item_count: Number(inspected.total_item_count),
            inspected_item_count: Number(inspected.inspected_item_count),
            remaining_item_count:
              Number(inspected.total_item_count) -
              Number(inspected.inspected_item_count),
            inspected_at: inspected.inspected_at
          },
          inspection: {
            items_inspected: Number(inspected.updated_item_count),
            items_restocked: Number(inspected.restock_count),
            stock_movements: Number(inspected.movement_count)
          }
        });
      }
      // PRODUCTS - GET
      // ============================================================

      if (
        path === "/api/products" &&
        request.method === "GET"
      ) {
        const permission = await requirePermission('products.view');

        if (permission.error) return permission.error;

        const auth = permission.auth;

        const rows = await sql`
          SELECT
            id,
            organization_id,
            name,
            category,
            price,
            stock,
            description,
            created_at,
            currency,
            item_type,
            item_category,
            unit
          FROM products
          WHERE organization_id = ${auth.organizationId}
          ORDER BY created_at DESC
        `;

        return json(rows);
      }

      // ============================================================
      // PRODUCTS - POST
      // ============================================================

      if (
        path === "/api/products" &&
        request.method === "POST"
      ) {
        const permission = await requirePermission('products.create');

        if (permission.error) return permission.error;

        const auth = permission.auth;

        const body = await request.json();

        const result = await sql`
          INSERT INTO products (
            organization_id,
            name,
            category,
            price,
            stock,
            description,
            currency,
            item_type,
            item_category,
            unit
          )
          VALUES (
            ${auth.organizationId},
            ${body.name || "Unnamed"},
            ${body.category || null},
            ${Number(body.price ?? 0)},
            ${Number(body.stock ?? 0)},
            ${body.description || null},
            ${body.currency || "ZAR"},
            ${body.item_type || null},
            ${body.item_category || null},
            ${body.unit || null}
          )
          RETURNING *
        `;

        return json(
          result[0],
          201
        );
      }

      const productIdMatch = path.match(
        /^\/api\/products\/([^/]+)$/
      );

      // ============================================================
      // PRODUCTS - PUT
      // ============================================================

      if (
        productIdMatch &&
        request.method === "PUT"
      ) {
        const permission = await requirePermission('products.update');

        if (permission.error) return permission.error;

        const auth = permission.auth;

        const id = productIdMatch[1];

        const body = await request.json();

        const result = await sql`
          UPDATE products
          SET
            name = COALESCE(
              ${body.name ?? null},
              name
            ),

            category = COALESCE(
              ${body.category ?? null},
              category
            ),

            price = COALESCE(
              ${
                body.price !== undefined
                  ? Number(body.price)
                  : null
              },
              price
            ),


description = COALESCE(
              ${body.description ?? null},
              description
            ),

            currency = COALESCE(
              ${body.currency ?? null},
              currency
            ),

            item_type = COALESCE(
              ${body.item_type ?? null},
              item_type
            ),

            item_category = COALESCE(
              ${body.item_category ?? null},
              item_category
            ),

            unit = COALESCE(
              ${body.unit ?? null},
              unit
            )

          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}

          RETURNING *
        `;

        if (result.length === 0) {
          return json(
            { error: "Product not found" },
            404
          );
        }

        return json(result[0]);
      }

      // ============================================================
      // PRODUCTS - DELETE
      // ============================================================

      if (
        productIdMatch &&
        request.method === "DELETE"
      ) {
        const permission = await requirePermission('products.delete');

        if (permission.error) return permission.error;

        const auth = permission.auth;

        const id = productIdMatch[1];

        const result = await sql`
          DELETE FROM products p
          WHERE p.id = ${id}
            AND p.organization_id = ${auth.organizationId}
            AND NOT EXISTS (
              SELECT 1
              FROM material_issuance_items mii
              WHERE mii.organization_id = p.organization_id
                AND mii.product_id = p.id
            )
            AND NOT EXISTS (
              SELECT 1
              FROM material_stock_movements msm
              WHERE msm.organization_id = p.organization_id
                AND msm.product_id = p.id
            )
          RETURNING p.id
        `;

        if (result.length === 0) {
          const existingProduct = await sql`
            SELECT id
            FROM products
            WHERE id = ${id}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (existingProduct.length > 0) {
            return json({
              error: "This product has issuance or stock movement history and cannot be deleted."
            }, 409);
          }

          return json(
            { error: "Product not found" },
            404
          );
        }

        return json({
          success: true,
          id: result[0].id,
        });
      }

      // ============================================================
      // ============================================================
      // SALES - GET
      // SALES - GET
      // SALES - GET
      // ============================================================

            // ============================================================
      // ANALYTICS - SALES PERFORMANCE (READ ONLY)
      // ============================================================

      if (
        path === "/api/analytics/sales-performance" &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("analytics.sales_performance.view");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const startDate = url.searchParams.get("startDate");
        const endDate = url.searchParams.get("endDate");

        const validDate = value => {
          if (
            typeof value !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(value)
          ) return false;

          const parsed = new Date(`${value}T00:00:00.000Z`);

          return (
            !Number.isNaN(parsed.getTime()) &&
            parsed.toISOString().slice(0, 10) === value
          );
        };

        if (!validDate(startDate) || !validDate(endDate)) {
          return json({
            error: "Valid startDate and endDate values in YYYY-MM-DD format are required"
          }, 400);
        }

        if (startDate > endDate) {
          return json({
            error: "startDate cannot be later than endDate"
          }, 400);
        }

        const statusRows = await sql`
          SELECT
            COALESCE(NULLIF(LOWER(BTRIM(s.status)), ''), 'unknown') AS status,
            COALESCE(NULLIF(UPPER(BTRIM(s.currency)), ''), 'UNKNOWN') AS currency,
            COUNT(*)::int AS order_count
          FROM sales s
          WHERE s.organization_id = ${auth.organizationId}
            AND s.created_at >= ${startDate}::date
            AND s.created_at < (${endDate}::date + INTERVAL '1 day')
          GROUP BY 1, 2
          ORDER BY 2, 1
        `;

        const productRows = await sql`
          SELECT
            si.product_id,
            COALESCE(NULLIF(BTRIM(p.name), ''), 'Unnamed item') AS product_name,
            COALESCE(NULLIF(BTRIM(p.item_type), ''), 'Unspecified') AS item_type,
            COALESCE(
              NULLIF(BTRIM(p.item_category), ''),
              NULLIF(BTRIM(p.category), ''),
              'Uncategorized'
            ) AS category,
            COALESCE(NULLIF(UPPER(BTRIM(s.currency)), ''), 'UNKNOWN') AS currency,
            COALESCE(SUM(si.quantity), 0) AS quantity_sold,
            COALESCE(SUM(si.line_total), 0) AS revenue
          FROM sale_items si
          INNER JOIN sales s
            ON s.id = si.sale_id
           AND s.organization_id = ${auth.organizationId}
          INNER JOIN products p
            ON p.id = si.product_id
           AND p.organization_id = s.organization_id
          WHERE LOWER(BTRIM(COALESCE(s.status, ''))) = 'completed'
            AND s.created_at >= ${startDate}::date
            AND s.created_at < (${endDate}::date + INTERVAL '1 day')
          GROUP BY
            si.product_id, p.name, p.item_type,
            p.item_category, p.category, s.currency
          ORDER BY currency, quantity_sold DESC, revenue DESC
          LIMIT 100
        `;

        const categoryRows = await sql`
          SELECT
            COALESCE(
              NULLIF(BTRIM(p.item_category), ''),
              NULLIF(BTRIM(p.category), ''),
              'Uncategorized'
            ) AS category,
            COALESCE(NULLIF(UPPER(BTRIM(s.currency)), ''), 'UNKNOWN') AS currency,
            COALESCE(SUM(si.quantity), 0) AS quantity_sold,
            COALESCE(SUM(si.line_total), 0) AS revenue,
            COUNT(DISTINCT s.id)::int AS order_count
          FROM sale_items si
          INNER JOIN sales s
            ON s.id = si.sale_id
           AND s.organization_id = ${auth.organizationId}
          INNER JOIN products p
            ON p.id = si.product_id
           AND p.organization_id = s.organization_id
          WHERE LOWER(BTRIM(COALESCE(s.status, ''))) = 'completed'
            AND s.created_at >= ${startDate}::date
            AND s.created_at < (${endDate}::date + INTERVAL '1 day')
          GROUP BY 1, 2
          ORDER BY 2, revenue DESC
        `;

        const customItemRows = await sql`
          SELECT
            COALESCE(
              NULLIF(BTRIM(si.description), ''),
              'Unspecified custom item'
            ) AS item_description,
            COALESCE(NULLIF(UPPER(BTRIM(s.currency)), ''), 'UNKNOWN') AS currency,
            COALESCE(SUM(si.quantity), 0) AS quantity_sold,
            COALESCE(SUM(si.line_total), 0) AS revenue
          FROM sale_items si
          INNER JOIN sales s
            ON s.id = si.sale_id
           AND s.organization_id = ${auth.organizationId}
          WHERE si.product_id IS NULL
            AND LOWER(BTRIM(COALESCE(s.status, ''))) = 'completed'
            AND s.created_at >= ${startDate}::date
            AND s.created_at < (${endDate}::date + INTERVAL '1 day')
          GROUP BY 1, 2
          ORDER BY 2, revenue DESC
          LIMIT 100
        `;

        return json({
          start_date: startDate,
          end_date: endDate,
          order_statuses: statusRows,
          top_products: productRows,
          category_performance: categoryRows,
          custom_items: customItemRows
        });
      }
if (
        path === "/api/sales" &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("sales.view");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const rows = await sql`
          SELECT
            s.id,
            s.customer_id,
            s.person_id,
            c.name AS legacy_customer_name,
            CASE
              WHEN p.entity_kind = 'Organization'
                THEN COALESCE(
                  NULLIF(p.organization_name, ''),
                  'Unnamed organization'
                )
              WHEN p.id IS NOT NULL
                THEN COALESCE(
                  NULLIF(
                    BTRIM(CONCAT_WS(' ', p.first_name, p.last_name)),
                    ''
                  ),
                  NULLIF(p.organization_name, ''),
                  'Unnamed person'
                )
              ELSE c.name
            END AS customer_name,
            CASE
              WHEN p.id IS NULL THEN NULL
              WHEN p.entity_kind = 'Organization'
                THEN COALESCE(
                  NULLIF(p.organization_name, ''),
                  'Unnamed organization'
                )
              ELSE COALESCE(
                NULLIF(
                  BTRIM(CONCAT_WS(' ', p.first_name, p.last_name)),
                  ''
                ),
                NULLIF(p.organization_name, ''),
                'Unnamed person'
              )
            END AS person_name,
            p.entity_kind,
            p.organization_name,
            p.first_name,
            p.last_name,
            p.email AS person_email,
            p.phone AS person_phone,
            s.walk_in_name,
            s.walk_in_phone,
            s.walk_in_email,
            s.walk_in_address,
            s.walk_in_notes,
            s.total_amount,
            s.status,
            s.currency,
            s.created_at
          FROM sales s
          LEFT JOIN customers c
            ON c.id = s.customer_id
          LEFT JOIN people p
            ON p.id = s.person_id
           AND p.organization_id = s.organization_id
          WHERE s.organization_id = ${auth.organizationId}
          ORDER BY s.created_at DESC
        `;

        return json(rows);
      }

      // ============================================================
      // ============================================================
      // SALES ITEMS - GET
      // ============================================================

      const saleItemsMatch = path.match(
        /^\/api\/sales\/([^/]+)\/items$/
      );

      if (
        saleItemsMatch &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("sales.view");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const saleId = saleItemsMatch[1];

        const rows = await sql`
          SELECT
            si.id,
            si.sale_id,
            si.product_id,
            p.name AS product_name,
            si.description,
            si.quantity,
            si.unit_price,
            si.discount,
            si.tax,
            si.line_total,
            si.created_at
          FROM sale_items si
          LEFT JOIN products p
            ON p.id = si.product_id
          INNER JOIN sales s
            ON s.id = si.sale_id
          WHERE si.sale_id = ${saleId}
            AND s.organization_id = ${auth.organizationId}
          ORDER BY si.created_at ASC
        `;

        return json(rows);
      }
      // SALES - POST
      // ============================================================

      if (
        path === "/api/sales" &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("sales.create");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const body = await request.json();

        let amount = Number(
          body.total_amount ?? 0
        );

        let calculatedItems = null;

        if (body.items !== undefined) {
          if (
            !Array.isArray(body.items) ||
            body.items.length === 0
          ) {
            return json(
              { error: "A sale must contain at least one item" },
              400
            );
          }

          calculatedItems = [];
          let subtotal = 0;
          let itemDiscountTotal = 0;
          let itemTaxTotal = 0;

          for (
            let index = 0;
            index < body.items.length;
            index++
          ) {
            const item = body.items[index] || {};

            const quantity = Number(
              item.quantity ?? 1
            );

            const unitPrice = Number(
              item.unit_price ?? 0
            );

            const itemDiscount = Number(
              item.discount ?? 0
            );

            const itemTax = Number(
              item.tax ?? 0
            );

            const description = String(
              item.description ||
              item.product_name ||
              ""
            ).trim();

            if (!description) {
              return json(
                {
                  error: `Sale item ${index + 1} requires a description`,
                },
                400
              );
            }

            if (
              !Number.isFinite(quantity) ||
              quantity <= 0
            ) {
              return json(
                {
                  error: `Sale item ${index + 1} has an invalid quantity`,
                },
                400
              );
            }

            if (
              !Number.isFinite(unitPrice) ||
              unitPrice < 0
            ) {
              return json(
                {
                  error: `Sale item ${index + 1} has an invalid unit price`,
                },
                400
              );
            }

            if (
              !Number.isFinite(itemDiscount) ||
              itemDiscount < 0
            ) {
              return json(
                {
                  error: `Sale item ${index + 1} has an invalid discount`,
                },
                400
              );
            }

            if (
              !Number.isFinite(itemTax) ||
              itemTax < 0
            ) {
              return json(
                {
                  error: `Sale item ${index + 1} has an invalid tax`,
                },
                400
              );
            }

            const productId =
              item.product_id || null;

            if (productId) {
              const productResult = await sql`
                SELECT id, name
                FROM products
                WHERE id = ${productId}
                  AND organization_id = ${auth.organizationId}
                LIMIT 1
              `;

              if (productResult.length === 0) {
                return json(
                  {
                    error: `Product for sale item ${index + 1} was not found in this organization`,
                  },
                  400
                );
              }
            }

            const gross = quantity * unitPrice;
            const lineTotal =
              Math.max(0, gross - itemDiscount) +
              itemTax;

            subtotal += gross;
            itemDiscountTotal += itemDiscount;
            itemTaxTotal += itemTax;

            calculatedItems.push({
              productId,
              description,
              quantity,
              unitPrice,
              discount: itemDiscount,
              tax: itemTax,
              lineTotal,
            });
          }

          amount = calculatedItems.reduce(
            (sum, item) => sum + item.lineTotal,
            0
          );
        }

        if (
          !Number.isFinite(amount) ||
          amount < 0
        ) {
          return json(
            { error: "Invalid sale total amount" },
            400
          );
        }

        const personId = body.person_id || null;
        const customerId = personId
          ? null
          : body.customer_id || null;

        if (personId) {
          const personResult = await sql`
            SELECT id
            FROM people
            WHERE id = ${personId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (personResult.length === 0) {
            return json(
              { error: "Selected person was not found in this organization" },
              400
            );
          }
        }

        const result = await sql`
          INSERT INTO sales (
            organization_id,
            person_id,
            customer_id,
            walk_in_name,
            walk_in_phone,
            walk_in_email,
            walk_in_address,
            walk_in_notes,
            total_amount,
            status,
            currency
          )
          VALUES (
            ${auth.organizationId},
            ${personId},
            ${customerId},
            ${personId || customerId ? null : body.walk_in_name || null},
            ${personId || customerId ? null : body.walk_in_phone || null},
            ${personId || customerId ? null : body.walk_in_email || null},
            ${personId || customerId ? null : body.walk_in_address || null},
            ${personId || customerId ? null : body.walk_in_notes || null},
            ${amount},
            ${body.status || "completed"},
            ${body.currency || "USD"}
          )
          RETURNING *
        `;

        const sale = result[0];

        if (calculatedItems) {
          try {
            for (const item of calculatedItems) {
              await sql`
                INSERT INTO sale_items (
                  sale_id,
                  product_id,
                  description,
                  quantity,
                  unit_price,
                  discount,
                  tax,
                  line_total
                )
                VALUES (
                  ${sale.id},
                  ${item.productId},
                  ${item.description},
                  ${item.quantity},
                  ${item.unitPrice},
                  ${item.discount},
                  ${item.tax},
                  ${item.lineTotal}
                )
              `;
            }
          } catch (error) {
            await sql`
              DELETE FROM sale_items
              WHERE sale_id = ${sale.id}
            `;

            await sql`
              DELETE FROM sales
              WHERE id = ${sale.id}
                AND organization_id = ${auth.organizationId}
            `;

            throw error;
          }
        }

        return json(
          sale,
          201
        );
      }
      const saleIdMatch = path.match(
        /^\/api\/sales\/([^/]+)$/
      );

      // ============================================================
      // ============================================================
      // SALES - PUT
      // ============================================================

      if (
        saleIdMatch &&
        request.method === "PUT"
      ) {
        const permission = await requirePermission("sales.update");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const id = saleIdMatch[1];
        const body = await request.json();

        let calculatedItems = null;
        let amount = body.total_amount ?? null;

        const existingSale = await sql`
          SELECT *
          FROM sales
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (existingSale.length === 0) {
          return json(
            { error: "Sale not found" },
            404
          );
        }

        const oldSale = existingSale[0];

        const hasPersonId =
          Object.prototype.hasOwnProperty.call(body, "person_id");

        const hasCustomerId =
          Object.prototype.hasOwnProperty.call(body, "customer_id");

        const relationshipChanged =
          hasPersonId || hasCustomerId;

        let nextPersonId = oldSale.person_id || null;
        let nextCustomerId = oldSale.customer_id || null;

        if (hasPersonId) {
          nextPersonId = body.person_id || null;

          if (nextPersonId) {
            nextCustomerId = null;
          } else if (!hasCustomerId) {
            nextCustomerId = null;
          }
        }

        if (hasCustomerId) {
          nextCustomerId = body.customer_id || null;

          if (nextCustomerId) {
            nextPersonId = null;
          }
        }

        if (nextPersonId) {
          const personResult = await sql`
            SELECT id
            FROM people
            WHERE id = ${nextPersonId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (personResult.length === 0) {
            return json(
              { error: "Selected person was not found in this organization" },
              400
            );
          }
        }

        let oldItems = [];

        if (body.items !== undefined) {
          if (
            !Array.isArray(body.items) ||
            body.items.length === 0
          ) {
            return json(
              { error: "A sale must contain at least one item" },
              400
            );
          }


          oldItems = await sql`
            SELECT *
            FROM sale_items
            WHERE sale_id = ${id}
            ORDER BY created_at ASC
          `;

          calculatedItems = [];
          let subtotal = 0;
          let itemDiscountTotal = 0;
          let itemTaxTotal = 0;

          for (
            let index = 0;
            index < body.items.length;
            index++
          ) {
            const item = body.items[index] || {};

            const quantity = Number(
              item.quantity ?? 1
            );

            const unitPrice = Number(
              item.unit_price ?? 0
            );

            const itemDiscount = Number(
              item.discount ?? 0
            );

            const itemTax = Number(
              item.tax ?? 0
            );

            const description = String(
              item.description ||
              item.product_name ||
              ""
            ).trim();

            if (!description) {
              return json(
                {
                  error: `Sale item ${index + 1} requires a description`,
                },
                400
              );
            }

            if (
              !Number.isFinite(quantity) ||
              quantity <= 0
            ) {
              return json(
                {
                  error: `Sale item ${index + 1} has an invalid quantity`,
                },
                400
              );
            }

            if (
              !Number.isFinite(unitPrice) ||
              unitPrice < 0
            ) {
              return json(
                {
                  error: `Sale item ${index + 1} has an invalid unit price`,
                },
                400
              );
            }

            if (
              !Number.isFinite(itemDiscount) ||
              itemDiscount < 0
            ) {
              return json(
                {
                  error: `Sale item ${index + 1} has an invalid discount`,
                },
                400
              );
            }

            if (
              !Number.isFinite(itemTax) ||
              itemTax < 0
            ) {
              return json(
                {
                  error: `Sale item ${index + 1} has an invalid tax`,
                },
                400
              );
            }

            const productId =
              item.product_id || null;

            if (productId) {
              const productResult = await sql`
                SELECT id
                FROM products
                WHERE id = ${productId}
                  AND organization_id = ${auth.organizationId}
                LIMIT 1
              `;

              if (productResult.length === 0) {
                return json(
                  {
                    error: `Product for sale item ${index + 1} was not found in this organization`,
                  },
                  400
                );
              }
            }

            const gross = quantity * unitPrice;
            const lineTotal =
              Math.max(0, gross - itemDiscount) +
              itemTax;

            subtotal += gross;
            itemDiscountTotal += itemDiscount;
            itemTaxTotal += itemTax;

            calculatedItems.push({
              productId,
              description,
              quantity,
              unitPrice,
              discount: itemDiscount,
              tax: itemTax,
              lineTotal,
            });
          }

          amount = calculatedItems.reduce(
            (sum, item) => sum + item.lineTotal,
            0
          );
        }

        if (
          amount !== null &&
          (
            !Number.isFinite(Number(amount)) ||
            Number(amount) < 0
          )
        ) {
          return json(
            { error: "Invalid sale total amount" },
            400
          );
        }

        const result = await sql`
          UPDATE sales
          SET
            person_id = ${nextPersonId},
            customer_id = ${nextCustomerId},

            walk_in_name = CASE
              WHEN ${relationshipChanged && (nextPersonId || nextCustomerId) ? true : false}
                THEN NULL
              WHEN ${Object.prototype.hasOwnProperty.call(body, "walk_in_name")}
                THEN ${body.walk_in_name || null}
              ELSE walk_in_name
            END,

            walk_in_phone = CASE
              WHEN ${relationshipChanged && (nextPersonId || nextCustomerId) ? true : false}
                THEN NULL
              WHEN ${Object.prototype.hasOwnProperty.call(body, "walk_in_phone")}
                THEN ${body.walk_in_phone || null}
              ELSE walk_in_phone
            END,

            walk_in_email = CASE
              WHEN ${relationshipChanged && (nextPersonId || nextCustomerId) ? true : false}
                THEN NULL
              WHEN ${Object.prototype.hasOwnProperty.call(body, "walk_in_email")}
                THEN ${body.walk_in_email || null}
              ELSE walk_in_email
            END,

            walk_in_address = CASE
              WHEN ${relationshipChanged && (nextPersonId || nextCustomerId) ? true : false}
                THEN NULL
              WHEN ${Object.prototype.hasOwnProperty.call(body, "walk_in_address")}
                THEN ${body.walk_in_address || null}
              ELSE walk_in_address
            END,

            walk_in_notes = CASE
              WHEN ${relationshipChanged && (nextPersonId || nextCustomerId) ? true : false}
                THEN NULL
              WHEN ${Object.prototype.hasOwnProperty.call(body, "walk_in_notes")}
                THEN ${body.walk_in_notes || null}
              ELSE walk_in_notes
            END,

            total_amount = COALESCE(
              ${amount === null ? null : Number(amount)},
              total_amount
            ),

            status = COALESCE(
              ${body.status ?? null},
              status
            )

          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}

          RETURNING *
        `;

        if (result.length === 0) {
          return json(
            { error: "Sale not found" },
            404
          );
        }

        if (calculatedItems) {
          try {
            await sql`
              DELETE FROM sale_items
              WHERE sale_id = ${id}
            `;

            for (const item of calculatedItems) {
              await sql`
                INSERT INTO sale_items (
                  sale_id,
                  product_id,
                  description,
                  quantity,
                  unit_price,
                  discount,
                  tax,
                  line_total
                )
                VALUES (
                  ${id},
                  ${item.productId},
                  ${item.description},
                  ${item.quantity},
                  ${item.unitPrice},
                  ${item.discount},
                  ${item.tax},
                  ${item.lineTotal}
                )
              `;
            }
          } catch (error) {
            await sql`
              DELETE FROM sale_items
              WHERE sale_id = ${id}
            `;

            for (const item of oldItems) {
              await sql`
                INSERT INTO sale_items (
                  id,
                  sale_id,
                  product_id,
                  description,
                  quantity,
                  unit_price,
                  discount,
                  tax,
                  line_total,
                  created_at
                )
                VALUES (
                  ${item.id},
                  ${id},
                  ${item.product_id},
                  ${item.description},
                  ${item.quantity},
                  ${item.unit_price},
                  ${item.discount},
                  ${item.tax},
                  ${item.line_total},
                  ${item.created_at}
                )
              `;
            }

            await sql`
              UPDATE sales
              SET
                person_id = ${oldSale.person_id},
                customer_id = ${oldSale.customer_id},
                walk_in_name = ${oldSale.walk_in_name},
                walk_in_phone = ${oldSale.walk_in_phone},
                walk_in_email = ${oldSale.walk_in_email},
                walk_in_address = ${oldSale.walk_in_address},
                walk_in_notes = ${oldSale.walk_in_notes},
                total_amount = ${oldSale.total_amount},
                status = ${oldSale.status},
                currency = ${oldSale.currency}
              WHERE id = ${id}
                AND organization_id = ${auth.organizationId}
            `;

            throw error;
          }
        }

        return json(result[0]);
      }
      // SALES - DELETE
      // ============================================================

      if (
        saleIdMatch &&
        request.method === "DELETE"
      ) {
        const permission = await requirePermission("sales.delete");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const id = saleIdMatch[1];

        const existingSale = await sql`
          SELECT id
          FROM sales
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (existingSale.length === 0) {
          return json(
            { error: "Sale not found" },
            404
          );
        }

        await sql`
          DELETE FROM sale_items
          WHERE sale_id = ${id}
        `;

        await sql`
          DELETE FROM sales
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
        `;

        return json({
          success: true,
        });
      }
      // ============================================================
      // ============================================================
      // ACTIVITY ACCOUNTABILITY - LIST
      // ============================================================

      if (
        path === "/api/activity-accountabilities" &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("expenses.activity.view");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const rows = await sql`
          SELECT
            a.*,
            COALESCE(
              (
                SELECT json_agg(to_jsonb(i) ORDER BY i.created_at, i.id)
                FROM activity_accountability_items i
                WHERE i.organization_id = a.organization_id
                  AND i.activity_id = a.id
              ),
              '[]'::json
            ) AS planned_items,
            COALESCE(
              (
                SELECT jsonb_agg(to_jsonb(m) ORDER BY m.movement_date, m.created_at, m.id)
                FROM activity_accountability_cash_movements m
                WHERE m.organization_id = a.organization_id
                  AND m.activity_id = a.id
              ),
              '[]'::jsonb
            ) AS cash_movements,
            COALESCE(
              (
                SELECT jsonb_agg(
                  jsonb_build_object(
                    'link', to_jsonb(l),
                    'expense', to_jsonb(e)
                  )
                  ORDER BY l.linked_at, l.id
                )
                FROM activity_accountability_expenses l
                JOIN expenses e
                  ON e.organization_id = l.organization_id
                 AND e.id = l.expense_id
                WHERE l.organization_id = a.organization_id
                  AND l.activity_id = a.id
              ),
              '[]'::jsonb
            ) AS linked_expenses,
            COALESCE(
              (
                SELECT jsonb_agg(to_jsonb(al) ORDER BY al.requested_at, al.id)
                FROM activity_accountability_allocations al
                WHERE al.organization_id = a.organization_id
                  AND al.activity_id = a.id
              ),
              '[]'::jsonb
            ) AS additional_allocations,
            (
              SELECT
                to_jsonb(r) || jsonb_build_object(
                  'payments',
                  COALESCE(
                    (
                      SELECT jsonb_agg(
                        to_jsonb(p)
                        ORDER BY p.payment_date, p.created_at, p.id
                      )
                      FROM activity_accountability_reimbursement_payments p
                      WHERE p.organization_id = r.organization_id
                        AND p.reimbursement_id = r.id
                    ),
                    '[]'::jsonb
                  )
                )
              FROM activity_accountability_reimbursements r
              WHERE r.organization_id = a.organization_id
                AND r.activity_id = a.id
              LIMIT 1
            ) AS reimbursement
          FROM activity_accountabilities a
          WHERE a.organization_id = ${auth.organizationId}
          ORDER BY a.created_at DESC, a.id DESC
        `;

        return json(rows);
      }

      // ============================================================
      // ACTIVITY ACCOUNTABILITY - VIEW ONE
      // ============================================================

      const activityAccountabilityMatch = path.match(
        /^\/api\/activity-accountabilities\/([0-9a-fA-F-]{36})$/
      );

      if (
        activityAccountabilityMatch &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("expenses.activity.view");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const activityId = activityAccountabilityMatch[1];

        const rows = await sql`
          SELECT
            a.*,
            COALESCE(
              (
                SELECT json_agg(to_jsonb(i) ORDER BY i.created_at, i.id)
                FROM activity_accountability_items i
                WHERE i.organization_id = a.organization_id
                  AND i.activity_id = a.id
              ),
              '[]'::json
            ) AS planned_items,
            COALESCE(
              (
                SELECT jsonb_agg(to_jsonb(m) ORDER BY m.movement_date, m.created_at, m.id)
                FROM activity_accountability_cash_movements m
                WHERE m.organization_id = a.organization_id
                  AND m.activity_id = a.id
              ),
              '[]'::jsonb
            ) AS cash_movements,
            COALESCE(
              (
                SELECT jsonb_agg(
                  jsonb_build_object(
                    'link', to_jsonb(l),
                    'expense', to_jsonb(e)
                  )
                  ORDER BY l.linked_at, l.id
                )
                FROM activity_accountability_expenses l
                JOIN expenses e
                  ON e.organization_id = l.organization_id
                 AND e.id = l.expense_id
                WHERE l.organization_id = a.organization_id
                  AND l.activity_id = a.id
              ),
              '[]'::jsonb
            ) AS linked_expenses,
            COALESCE(
              (
                SELECT jsonb_agg(to_jsonb(al) ORDER BY al.requested_at, al.id)
                FROM activity_accountability_allocations al
                WHERE al.organization_id = a.organization_id
                  AND al.activity_id = a.id
              ),
              '[]'::jsonb
            ) AS additional_allocations,
            (
              SELECT
                to_jsonb(r) || jsonb_build_object(
                  'payments',
                  COALESCE(
                    (
                      SELECT jsonb_agg(
                        to_jsonb(p)
                        ORDER BY p.payment_date, p.created_at, p.id
                      )
                      FROM activity_accountability_reimbursement_payments p
                      WHERE p.organization_id = r.organization_id
                        AND p.reimbursement_id = r.id
                    ),
                    '[]'::jsonb
                  )
                )
              FROM activity_accountability_reimbursements r
              WHERE r.organization_id = a.organization_id
                AND r.activity_id = a.id
              LIMIT 1
            ) AS reimbursement
          FROM activity_accountabilities a
          WHERE a.id = ${activityId}
            AND a.organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (rows.length === 0) {
          return json({ error: "Activity not found" }, 404);
        }

        return json(rows[0]);
      }

      // ============================================================
      // ============================================================
      // ACTIVITY ACCOUNTABILITY - AUDIT HISTORY
      // ============================================================

      const activityAccountabilityAuditLogsMatch = path.match(
        /^\/api\/activity-accountabilities\/([0-9a-fA-F-]{36})\/audit-logs$/
      );

      if (
        activityAccountabilityAuditLogsMatch &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("expenses.activity.view");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const activityId = activityAccountabilityAuditLogsMatch[1];

        if (
          !/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(activityId)
        ) {
          return json({ error: "Invalid activity ID" }, 400);
        }

        const activity = await sql`
          SELECT id
          FROM activity_accountabilities
          WHERE id = ${activityId}::uuid
            AND organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (activity.length === 0) {
          return json({ error: "Activity not found" }, 404);
        }

        const rows = await sql`
          SELECT
            id,
            organization_id,
            activity_id,
            actor_user_id,
            action,
            before_state,
            after_state,
            reason,
            created_at
          FROM activity_accountability_audit_logs
          WHERE organization_id = ${auth.organizationId}
            AND activity_id = ${activityId}::uuid
          ORDER BY created_at ASC, id ASC
        `;

        return json(rows);
      }
      // ACTIVITY ACCOUNTABILITY - CREATE DRAFT
      // ============================================================

      if (
        path === "/api/activity-accountabilities" &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("expenses.activity.create");
        if (permission.error) return permission.error;
        const { auth } = permission;

        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "A valid JSON request body is required" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "A JSON object is required" }, 400);
        }

        const activityName = typeof body.activity_name === "string"
          ? body.activity_name.trim()
          : "";
        const activityType = typeof body.activity_type === "string"
          ? body.activity_type.trim()
          : "";
        const purpose = typeof body.purpose === "string"
          ? body.purpose.trim()
          : "";
        const responsiblePersonId = typeof body.responsible_person_id === "string"
          ? body.responsible_person_id.trim()
          : "";
        const startDate = typeof body.start_date === "string"
          ? body.start_date.trim()
          : "";
        const endDate = typeof body.end_date === "string"
          ? body.end_date.trim()
          : "";
        const requestedAmountInput = body.requested_amount;
        const requestedAmount = (
          typeof requestedAmountInput === "number" ||
          (typeof requestedAmountInput === "string" && requestedAmountInput.trim() !== "")
        )
          ? Number(requestedAmountInput)
          : NaN;

        if (!activityName || activityName.length > 200) {
          return json({ error: "activity_name must contain 1 to 200 characters" }, 400);
        }

        if (!activityType || activityType.length > 80) {
          return json({ error: "activity_type must contain 1 to 80 characters" }, 400);
        }

        if (!purpose) {
          return json({ error: "purpose is required" }, 400);
        }

        if (!/^[0-9a-fA-F-]{36}$/.test(responsiblePersonId)) {
          return json({ error: "A valid responsible_person_id is required" }, 400);
        }

        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(endDate) ||
          Number.isNaN(Date.parse(`${startDate}T00:00:00Z`)) ||
          Number.isNaN(Date.parse(`${endDate}T00:00:00Z`)) ||
          endDate < startDate
        ) {
          return json({ error: "Valid activity dates are required and end_date cannot precede start_date" }, 400);
        }

        if (!Number.isFinite(requestedAmount) || requestedAmount <= 0) {
          return json({ error: "requested_amount must be greater than zero" }, 400);
        }

        if (requestedAmount > 999999999999.99) {
          return json({ error: "requested_amount exceeds the supported limit" }, 400);
        }

        const currency = typeof body.currency === "string"
          ? body.currency.trim().toUpperCase()
          : "";

        if (currency && !/^[A-Z]{3,10}$/.test(currency)) {
          return json({ error: "currency must contain 3 to 10 letters" }, 400);
        }

        const result = await sql`
          WITH created AS (
            INSERT INTO activity_accountabilities (
              organization_id,
              activity_name,
              activity_type,
              purpose,
              start_date,
              end_date,
              responsible_person_id,
              requested_amount,
              currency,
              status,
              requested_by_user_id
            )
            SELECT
              ${auth.organizationId},
              ${activityName},
              ${activityType},
              ${purpose},
              ${startDate}::date,
              ${endDate}::date,
              ${responsiblePersonId}::uuid,
              ${requestedAmount},
              COALESCE(
                NULLIF(${currency}, ''),
                (
                  SELECT currency
                  FROM organizations
                  WHERE id = ${auth.organizationId}
                ),
                'USD'
              ),
              'draft',
              ${auth.user.id}
            RETURNING *
          ),
          audit AS (
            INSERT INTO activity_accountability_audit_logs (
              organization_id,
              activity_id,
              actor_user_id,
              action,
              before_state,
              after_state,
              reason
            )
            SELECT
              organization_id,
              id,
              ${auth.user.id},
              'activity_created',
              NULL,
              to_jsonb(created),
              'Draft activity created'
            FROM created
            RETURNING id
          )
          SELECT created.*
          FROM created
          CROSS JOIN audit
        `;

        if (result.length === 0) {
          return json({
            error: "Activity could not be created. Confirm the organization currency and responsible person are valid and active."
          }, 400);
        }

        return json(result[0], 201);
      }
      // ============================================================
      // ACTIVITY ACCOUNTABILITY - PLANNED ITEMS
      // ============================================================

      const activityItemsMatch = path.match(
        /^\/api\/activity-accountabilities\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\/items(?:\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}))?$/
      );

      if (
        activityItemsMatch &&
        ["POST", "PUT", "DELETE"].includes(request.method)
      ) {
        const activityId = activityItemsMatch[1];
        const itemId = activityItemsMatch[2] || null;

        if (request.method === "POST" && itemId) {
          return json({ error: "Do not include an item ID when creating an item" }, 400);
        }

        if (request.method !== "POST" && !itemId) {
          return json({ error: "An item ID is required for this operation" }, 400);
        }

        const permission = await requirePermission("expenses.activity.update");
        if (permission.error) return permission.error;

        const { auth } = permission;

        if (request.method === "DELETE") {
          const result = await sql`
            WITH parent AS (
              SELECT id
              FROM activity_accountabilities
              WHERE organization_id = ${auth.organizationId}
                AND id = ${activityId}::uuid
                AND status IN ('draft', 'rejected')
              FOR UPDATE
            ),
            target AS (
              SELECT i.*
              FROM activity_accountability_items i
              JOIN parent p ON p.id = i.activity_id
              WHERE i.organization_id = ${auth.organizationId}
                AND i.activity_id = ${activityId}::uuid
                AND i.id = ${itemId}::uuid
              FOR UPDATE OF i
            ),
            deleted AS (
              DELETE FROM activity_accountability_items i
              USING target t
              WHERE i.organization_id = t.organization_id
                AND i.id = t.id
              RETURNING i.*
            ),
            audit AS (
              INSERT INTO activity_accountability_audit_logs (
                organization_id,
                activity_id,
                actor_user_id,
                action,
                before_state,
                after_state,
                reason
              )
              SELECT
                d.organization_id,
                d.activity_id,
                ${auth.user.id},
                'planned_item_deleted',
                to_jsonb(t),
                NULL,
                'Planned item deleted'
              FROM deleted d
              JOIN target t
                ON t.organization_id = d.organization_id
               AND t.id = d.id
              RETURNING id
            )
            SELECT deleted.*
            FROM deleted
            CROSS JOIN audit
          `;

          if (result.length === 0) {
            return json({
              error: "Planned item was not found or its activity is not editable"
            }, 404);
          }

          return json({ success: true, deleted_item: result[0] });
        }

        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "A valid JSON request body is required" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "A JSON object is required" }, 400);
        }

        const category = typeof body.category === "string"
          ? body.category.trim()
          : "";

        const description = body.description == null
          ? null
          : typeof body.description === "string"
            ? body.description.trim()
            : undefined;

        const plannedAmountInput = body.planned_amount;
        const plannedAmount = (
          typeof plannedAmountInput === "number" ||
          (typeof plannedAmountInput === "string" && plannedAmountInput.trim() !== "")
        )
          ? Number(plannedAmountInput)
          : NaN;

        if (!category || category.length > 120) {
          return json({ error: "category must contain 1 to 120 characters" }, 400);
        }

        if (description === undefined) {
          return json({ error: "description must be a string or null" }, 400);
        }

        if (!Number.isFinite(plannedAmount) || plannedAmount < 0) {
          return json({ error: "planned_amount must be zero or greater" }, 400);
        }

        if (plannedAmount > 999999999999.99) {
          return json({ error: "planned_amount exceeds the supported limit" }, 400);
        }

        if (request.method === "POST") {
          const result = await sql`
            WITH parent AS (
              SELECT id
              FROM activity_accountabilities
              WHERE organization_id = ${auth.organizationId}
                AND id = ${activityId}::uuid
                AND status IN ('draft', 'rejected')
              FOR UPDATE
            ),
            inserted AS (
              INSERT INTO activity_accountability_items (
                organization_id,
                activity_id,
                category,
                description,
                planned_amount
              )
              SELECT
                ${auth.organizationId},
                parent.id,
                ${category},
                ${description},
                ${plannedAmount}
              FROM parent
              RETURNING *
            ),
            audit AS (
              INSERT INTO activity_accountability_audit_logs (
                organization_id,
                activity_id,
                actor_user_id,
                action,
                before_state,
                after_state,
                reason
              )
              SELECT
                organization_id,
                activity_id,
                ${auth.user.id},
                'planned_item_created',
                NULL,
                to_jsonb(inserted),
                'Planned item created'
              FROM inserted
              RETURNING id
            )
            SELECT inserted.*
            FROM inserted
            CROSS JOIN audit
          `;

          if (result.length === 0) {
            return json({
              error: "Activity was not found or is not editable"
            }, 409);
          }

          return json(result[0], 201);
        }

        const result = await sql`
          WITH parent AS (
            SELECT id
            FROM activity_accountabilities
            WHERE organization_id = ${auth.organizationId}
              AND id = ${activityId}::uuid
              AND status IN ('draft', 'rejected')
            FOR UPDATE
          ),
          target AS (
            SELECT i.*
            FROM activity_accountability_items i
            JOIN parent p ON p.id = i.activity_id
            WHERE i.organization_id = ${auth.organizationId}
              AND i.activity_id = ${activityId}::uuid
              AND i.id = ${itemId}::uuid
            FOR UPDATE OF i
          ),
          changed AS (
            UPDATE activity_accountability_items i
            SET
              category = ${category},
              description = ${description},
              planned_amount = ${plannedAmount},
              updated_at = CURRENT_TIMESTAMP
            FROM target t
            WHERE i.organization_id = t.organization_id
              AND i.id = t.id
            RETURNING i.*
          ),
          audit AS (
            INSERT INTO activity_accountability_audit_logs (
              organization_id,
              activity_id,
              actor_user_id,
              action,
              before_state,
              after_state,
              reason
            )
            SELECT
              changed.organization_id,
              changed.activity_id,
              ${auth.user.id},
              'planned_item_updated',
              to_jsonb(target),
              to_jsonb(changed),
              'Planned item updated'
            FROM changed
            JOIN target
              ON target.organization_id = changed.organization_id
             AND target.id = changed.id
            RETURNING id
          )
          SELECT changed.*
          FROM changed
          CROSS JOIN audit
        `;

        if (result.length === 0) {
          return json({
            error: "Planned item was not found or its activity is not editable"
          }, 404);
        }

        return json(result[0]);
      }
      // ============================================================
      // ACTIVITY ACCOUNTABILITY - SUBMIT
      // ============================================================

      const activitySubmitMatch = path.match(
        /^\/api\/activity-accountabilities\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\/submit$/
      );

      if (activitySubmitMatch && request.method === "POST") {
        const permission = await requirePermission("expenses.activity.update");
        if (permission.error) return permission.error;
        const { auth } = permission;
        const activityId = activitySubmitMatch[1];

        const result = await sql`
          WITH parent AS (
            SELECT *
            FROM activity_accountabilities
            WHERE organization_id = ${auth.organizationId}
              AND id = ${activityId}::uuid
              AND status IN ('draft', 'rejected')
            FOR UPDATE
          ),
          planned AS (
            SELECT
              p.*,
              EXISTS (
                SELECT 1
                FROM activity_accountability_items i
                WHERE i.organization_id = p.organization_id
                  AND i.activity_id = p.id
              ) AS has_planned_items
            FROM parent p
          ),
          changed AS (
            UPDATE activity_accountabilities a
            SET
              status = 'submitted',
              updated_at = CURRENT_TIMESTAMP
            FROM planned p
            WHERE a.organization_id = p.organization_id
              AND a.id = p.id
              AND p.has_planned_items
            RETURNING a.*
          ),
          audit AS (
            INSERT INTO activity_accountability_audit_logs (
              organization_id,
              activity_id,
              actor_user_id,
              action,
              before_state,
              after_state,
              reason
            )
            SELECT
              changed.organization_id,
              changed.id,
              ${auth.user.id},
              'activity_submitted',
              to_jsonb(parent),
              to_jsonb(changed),
              'Activity submitted for approval'
            FROM changed
            JOIN parent
              ON parent.organization_id = changed.organization_id
             AND parent.id = changed.id
            RETURNING id
          )
          SELECT
            to_jsonb(changed) AS activity,
            FALSE AS missing_planned_items
          FROM changed
          CROSS JOIN audit

          UNION ALL

          SELECT
            NULL::jsonb AS activity,
            TRUE AS missing_planned_items
          FROM planned
          WHERE NOT has_planned_items
        `;

        if (result.length === 0) {
          return json({
            error: "Activity was not found or is not in a submittable status"
          }, 409);
        }

        if (result[0].missing_planned_items) {
          return json({
            error: "At least one planned item is required before submission."
          }, 409);
        }

        return json(result[0].activity);
      }

      // ============================================================
      // ACTIVITY ACCOUNTABILITY - APPROVE / REJECT
      // ============================================================

      const activityDecisionMatch = path.match(
        /^\/api\/activity-accountabilities\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\/(approve|reject)$/
      );

      if (activityDecisionMatch && request.method === "POST") {
        const permission = await requirePermission("expenses.activity.approve");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const activityId = activityDecisionMatch[1];
        const decision = activityDecisionMatch[2];

        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "A valid JSON request body is required" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "A JSON object is required" }, 400);
        }

        const decisionReason = typeof body.reason === "string"
          ? body.reason.trim()
          : "";

        if (decision === "reject" && !decisionReason) {
          return json({ error: "A reason is required when rejecting an activity" }, 400);
        }

        if (decisionReason.length > 2000) {
          return json({ error: "Decision reason cannot exceed 2000 characters" }, 400);
        }

        let approvedAmount = null;

        if (decision === "approve") {
          const amountInput = body.approved_amount;
          approvedAmount = (
            typeof amountInput === "number" ||
            (typeof amountInput === "string" && amountInput.trim() !== "")
          )
            ? Number(amountInput)
            : NaN;

          if (
            !Number.isFinite(approvedAmount) ||
            approvedAmount <= 0 ||
            approvedAmount > 999999999999.99
          ) {
            return json({
              error: "approved_amount must be a valid positive amount within the supported limit"
            }, 400);
          }
        }

        const existing = await sql`
          SELECT requested_amount
          FROM activity_accountabilities
          WHERE organization_id = ${auth.organizationId}
            AND id = ${activityId}::uuid
            AND status = 'submitted'
          LIMIT 1
        `;

        if (existing.length === 0) {
          return json({
            error: "Activity was not found or is not awaiting an approval decision"
          }, 409);
        }

        if (
          decision === "approve" &&
          approvedAmount > Number(existing[0].requested_amount) &&
          !decisionReason
        ) {
          return json({
            error: "A reason is required when approving an amount greater than the requested allocation"
          }, 400);
        }

        const nextStatus = decision === "approve" ? "approved" : "rejected";
        const auditAction = decision === "approve"
          ? "activity_approved"
          : "activity_rejected";

        const result = await sql`
          WITH parent AS (
            SELECT *
            FROM activity_accountabilities
            WHERE organization_id = ${auth.organizationId}
              AND id = ${activityId}::uuid
              AND status = 'submitted'
            FOR UPDATE
          ),
          changed AS (
            UPDATE activity_accountabilities a
            SET
              status = ${nextStatus},
              approved_amount = ${approvedAmount},
              approved_by_user_id = ${auth.user.id},
              approved_at = CURRENT_TIMESTAMP,
              approval_reason = NULLIF(${decisionReason}, ''),
              updated_at = CURRENT_TIMESTAMP
            FROM parent p
            WHERE a.organization_id = p.organization_id
              AND a.id = p.id
            RETURNING a.*
          ),
          audit AS (
            INSERT INTO activity_accountability_audit_logs (
              organization_id,
              activity_id,
              actor_user_id,
              action,
              before_state,
              after_state,
              reason
            )
            SELECT
              changed.organization_id,
              changed.id,
              ${auth.user.id},
              ${auditAction},
              to_jsonb(parent),
              to_jsonb(changed),
              NULLIF(${decisionReason}, '')
            FROM changed
            JOIN parent
              ON parent.organization_id = changed.organization_id
             AND parent.id = changed.id
            RETURNING id
          )
          SELECT changed.*
          FROM changed
          CROSS JOIN audit
        `;

        if (result.length === 0) {
          return json({
            error: "Activity status changed or it is no longer awaiting a decision"
          }, 409);
        }

        return json(result[0]);
      }
      // ============================================================
      // ACTIVITY ACCOUNTABILITY - START
      // ============================================================

      const activityStartMatch = path.match(
        /^\/api\/activity-accountabilities\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\/start$/
      );

      if (activityStartMatch && request.method === "POST") {
        const permission = await requirePermission("expenses.activity.update");
        if (permission.error) return permission.error;
        const { auth } = permission;
        const activityId = activityStartMatch[1];

        const result = await sql`
          WITH parent AS (
            SELECT *
            FROM activity_accountabilities
            WHERE organization_id = ${auth.organizationId}
              AND id = ${activityId}::uuid
              AND status = 'approved'
            FOR UPDATE
          ),
          changed AS (
            UPDATE activity_accountabilities a
            SET
              status = 'in_progress',
              updated_at = CURRENT_TIMESTAMP
            FROM parent p
            WHERE a.organization_id = p.organization_id
              AND a.id = p.id
            RETURNING a.*
          ),
          audit AS (
            INSERT INTO activity_accountability_audit_logs (
              organization_id,
              activity_id,
              actor_user_id,
              action,
              before_state,
              after_state,
              reason
            )
            SELECT
              changed.organization_id,
              changed.id,
              ${auth.user.id},
              'activity_started',
              to_jsonb(parent),
              to_jsonb(changed),
              'Approved activity started'
            FROM changed
            JOIN parent
              ON parent.organization_id = changed.organization_id
             AND parent.id = changed.id
            RETURNING id
          )
          SELECT changed.*
          FROM changed
          CROSS JOIN audit
        `;

        if (result.length === 0) {
          return json({
            error: "Activity was not found or has not been approved"
          }, 409);
        }

        return json(result[0]);
      }

      // ============================================================
      // ACTIVITY ACCOUNTABILITY - CASH ISSUE / RETURN
      // ============================================================

      const activityCashMatch = path.match(
        /^\/api\/activity-accountabilities\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\/cash-(issue|return)$/
      );

      if (activityCashMatch && request.method === "POST") {
        const activityId = activityCashMatch[1];
        const movementType = activityCashMatch[2];

        const permissionKey = movementType === "issue"
          ? "expenses.activity.cash.issue"
          : "expenses.activity.cash.return";

        const permission = await requirePermission(permissionKey);
        if (permission.error) return permission.error;
        const { auth } = permission;

        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "A valid JSON request body is required" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "A JSON object is required" }, 400);
        }

        const amountInput = body.amount;
        const amount = (
          typeof amountInput === "number" ||
          (typeof amountInput === "string" && amountInput.trim() !== "")
        )
          ? Number(amountInput)
          : NaN;

        if (
          !Number.isFinite(amount) ||
          amount <= 0 ||
          amount > 999999999999.99
        ) {
          return json({
            error: "amount must be a valid positive amount within the supported limit"
          }, 400);
        }

        const movementDate = body.movement_date == null
          ? null
          : typeof body.movement_date === "string"
            ? body.movement_date.trim()
            : undefined;

        if (
          movementDate === undefined ||
          (movementDate !== null && (
            !movementDate ||
            Number.isNaN(Date.parse(movementDate))
          ))
        ) {
          return json({
            error: "movement_date must be a valid date/time string or omitted"
          }, 400);
        }

        const referenceNote = body.reference_note == null
          ? null
          : typeof body.reference_note === "string"
            ? body.reference_note.trim()
            : undefined;

        if (referenceNote === undefined) {
          return json({ error: "reference_note must be a string or null" }, 400);
        }

        if (referenceNote && referenceNote.length > 2000) {
          return json({ error: "reference_note cannot exceed 2000 characters" }, 400);
        }

        if (movementType === "issue") {
          const result = await sql`
            WITH parent AS (
              SELECT *
              FROM activity_accountabilities
              WHERE organization_id = ${auth.organizationId}
                AND id = ${activityId}::uuid
                AND status IN ('approved', 'in_progress')
              FOR UPDATE
            ),
            inserted AS (
              INSERT INTO activity_accountability_cash_movements (
                organization_id,
                activity_id,
                movement_type,
                amount,
                currency,
                movement_date,
                issued_by_user_id,
                received_by_person_id,
                returned_by_person_id,
                received_by_user_id,
                recorded_by_user_id,
                reference_note
              )
              SELECT
                p.organization_id,
                p.id,
                'issue',
                ${amount},
                p.currency,
                COALESCE(${movementDate}::timestamp, CURRENT_TIMESTAMP),
                ${auth.user.id},
                p.responsible_person_id,
                NULL,
                NULL,
                ${auth.user.id},
                ${referenceNote}
              FROM parent p
              RETURNING *
            ),
            audit AS (
              INSERT INTO activity_accountability_audit_logs (
                organization_id,
                activity_id,
                actor_user_id,
                action,
                before_state,
                after_state,
                reason
              )
              SELECT
                inserted.organization_id,
                inserted.activity_id,
                ${auth.user.id},
                'cash_issued',
                to_jsonb(parent),
                to_jsonb(inserted),
                COALESCE(NULLIF(${referenceNote}, ''), 'Cash issued to responsible person')
              FROM inserted
              JOIN parent
                ON parent.organization_id = inserted.organization_id
               AND parent.id = inserted.activity_id
              RETURNING id
            )
            SELECT inserted.*
            FROM inserted
            CROSS JOIN audit
          `;

          if (result.length === 0) {
            return json({
              error: "Activity was not found or is not approved/in progress"
            }, 409);
          }

          return json(result[0], 201);
        }

        const result = await sql`
          WITH parent AS (
            SELECT *
            FROM activity_accountabilities
            WHERE organization_id = ${auth.organizationId}
              AND id = ${activityId}::uuid
              AND status IN ('approved', 'in_progress')
            FOR UPDATE
          ),
          inserted AS (
            INSERT INTO activity_accountability_cash_movements (
              organization_id,
              activity_id,
              movement_type,
              amount,
              currency,
              movement_date,
              issued_by_user_id,
              received_by_person_id,
              returned_by_person_id,
              received_by_user_id,
              recorded_by_user_id,
              reference_note
            )
            SELECT
              p.organization_id,
              p.id,
              'return',
              ${amount},
              p.currency,
              COALESCE(${movementDate}::timestamp, CURRENT_TIMESTAMP),
              NULL,
              NULL,
              p.responsible_person_id,
              ${auth.user.id},
              ${auth.user.id},
              ${referenceNote}
            FROM parent p
            RETURNING *
          ),
          audit AS (
            INSERT INTO activity_accountability_audit_logs (
              organization_id,
              activity_id,
              actor_user_id,
              action,
              before_state,
              after_state,
              reason
            )
            SELECT
              inserted.organization_id,
              inserted.activity_id,
              ${auth.user.id},
              'cash_returned',
              to_jsonb(parent),
              to_jsonb(inserted),
              COALESCE(NULLIF(${referenceNote}, ''), 'Unused cash returned by responsible person')
            FROM inserted
            JOIN parent
              ON parent.organization_id = inserted.organization_id
             AND parent.id = inserted.activity_id
            RETURNING id
          )
          SELECT inserted.*
          FROM inserted
          CROSS JOIN audit
        `;

        if (result.length === 0) {
          return json({
            error: "Activity was not found or is not approved/in progress"
          }, 409);
        }

        return json(result[0], 201);
      }
      // ============================================================
      // ACTIVITY ACCOUNTABILITY - LINK EXISTING EXPENSE
      // ============================================================

      const activityExpenseLinkMatch = path.match(
        /^\/api\/activity-accountabilities\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\/link-expense$/
      );

      if (activityExpenseLinkMatch && request.method === "POST") {
        const permission = await requirePermission("expenses.activity.expenses.link");
        if (permission.error) return permission.error;
        const { auth } = permission;
        const activityId = activityExpenseLinkMatch[1];

        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "A valid JSON request body is required" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "A JSON object is required" }, 400);
        }

        const expenseId = typeof body.expense_id === "string"
          ? body.expense_id.trim()
          : "";

        if (!/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(expenseId)) {
          return json({ error: "A valid existing expense_id is required" }, 400);
        }

        const result = await sql`
          WITH parent AS (
            SELECT *
            FROM activity_accountabilities
            WHERE organization_id = ${auth.organizationId}
              AND id = ${activityId}::uuid
              AND status IN ('approved', 'in_progress')
            FOR UPDATE
          ),
          target_expense AS (
            SELECT e.id
            FROM expenses e
            JOIN parent p
              ON p.organization_id = e.organization_id
            WHERE e.id = ${expenseId}::uuid
              AND UPPER(COALESCE(e.currency, '')) = UPPER(COALESCE(p.currency, ''))
          ),
          linked AS (
            INSERT INTO activity_accountability_expenses (
              organization_id,
              activity_id,
              expense_id,
              linked_by_user_id
            )
            SELECT
              p.organization_id,
              p.id,
              e.id,
              ${auth.user.id}
            FROM parent p
            CROSS JOIN target_expense e
            ON CONFLICT (organization_id, expense_id) DO NOTHING
            RETURNING *
          ),
          audit AS (
            INSERT INTO activity_accountability_audit_logs (
              organization_id,
              activity_id,
              actor_user_id,
              action,
              before_state,
              after_state,
              reason
            )
            SELECT
              linked.organization_id,
              linked.activity_id,
              ${auth.user.id},
              'expense_linked',
              to_jsonb(parent),
              to_jsonb(linked),
              'Existing Expenses record linked to Activity Accountability'
            FROM linked
            JOIN parent
              ON parent.organization_id = linked.organization_id
             AND parent.id = linked.activity_id
            RETURNING id
          )
          SELECT linked.*
          FROM linked
          CROSS JOIN audit
        `;

        if (result.length === 0) {
          return json({
            error: "The activity or expense was not found, the activity is not eligible, or this expense is already linked, or its currency does not match the activity currency."
          }, 409);
        }

        return json(result[0], 201);
      }
      // ============================================================
      // ACTIVITY ACCOUNTABILITY - REQUEST ADDITIONAL ALLOCATION
      // ============================================================

      const activityAllocationRequestMatch = path.match(
        /^\/api\/activity-accountabilities\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\/allocations$/
      );

      if (activityAllocationRequestMatch && request.method === "POST") {
        const permission = await requirePermission("expenses.activity.allocation.request");
        if (permission.error) return permission.error;
        const { auth } = permission;
        const activityId = activityAllocationRequestMatch[1];

        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "A valid JSON request body is required" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "A JSON object is required" }, 400);
        }

        const amountInput = body.requested_amount;
        const requestedAmount = (
          typeof amountInput === "number" ||
          (typeof amountInput === "string" && amountInput.trim() !== "")
        )
          ? Number(amountInput)
          : NaN;

        const reason = typeof body.reason === "string" ? body.reason.trim() : "";

        if (
          !Number.isFinite(requestedAmount) ||
          requestedAmount <= 0 ||
          requestedAmount > 999999999999.99
        ) {
          return json({
            error: "requested_amount must be a valid positive amount within the supported limit"
          }, 400);
        }

        if (!reason) {
          return json({ error: "A reason is required for an additional allocation request" }, 400);
        }

        if (reason.length > 2000) {
          return json({ error: "Request reason cannot exceed 2000 characters" }, 400);
        }

        const result = await sql`
          WITH parent AS (
            SELECT *
            FROM activity_accountabilities
            WHERE organization_id = ${auth.organizationId}
              AND id = ${activityId}::uuid
              AND status = 'in_progress'
            FOR UPDATE
          ),
          inserted AS (
            INSERT INTO activity_accountability_allocations (
              organization_id,
              activity_id,
              requested_amount,
              status,
              reason,
              requested_by_user_id
            )
            SELECT
              p.organization_id,
              p.id,
              ${requestedAmount},
              'pending',
              ${reason},
              ${auth.user.id}
            FROM parent p
            RETURNING *
          )
          SELECT * FROM inserted
        `;

        if (result.length === 0) {
          return json({
            error: "Activity was not found or is not in progress"
          }, 409);
        }

        return json(result[0], 201);
      }

      // ============================================================
      // ACTIVITY ACCOUNTABILITY - APPROVE / REJECT ADDITIONAL ALLOCATION
      // ============================================================

      const activityAllocationDecisionMatch = path.match(
        /^\/api\/activity-accountabilities\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\/allocations\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\/(approve|reject)$/
      );

      if (activityAllocationDecisionMatch && request.method === "POST") {
        const permission = await requirePermission("expenses.activity.allocation.approve");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const activityId = activityAllocationDecisionMatch[1];
        const allocationId = activityAllocationDecisionMatch[2];
        const decision = activityAllocationDecisionMatch[3];

        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "A valid JSON request body is required" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "A JSON object is required" }, 400);
        }

        const reviewReason = typeof body.reason === "string" ? body.reason.trim() : "";

        if (!reviewReason) {
          return json({ error: "A reason is required for an allocation decision" }, 400);
        }

        if (reviewReason.length > 2000) {
          return json({ error: "Review reason cannot exceed 2000 characters" }, 400);
        }

        let approvedAmount = null;

        if (decision === "approve") {
          const amountInput = body.approved_amount;
          approvedAmount = (
            typeof amountInput === "number" ||
            (typeof amountInput === "string" && amountInput.trim() !== "")
          )
            ? Number(amountInput)
            : NaN;

          if (
            !Number.isFinite(approvedAmount) ||
            approvedAmount <= 0 ||
            approvedAmount > 999999999999.99
          ) {
            return json({
              error: "approved_amount must be a valid positive amount within the supported limit"
            }, 400);
          }
        }

        const existing = await sql`
          SELECT requested_amount
          FROM activity_accountability_allocations
          WHERE organization_id = ${auth.organizationId}
            AND activity_id = ${activityId}::uuid
            AND id = ${allocationId}::uuid
            AND status = 'pending'
          LIMIT 1
        `;

        if (existing.length === 0) {
          return json({
            error: "Pending additional allocation request was not found"
          }, 409);
        }

        if (
          decision === "approve" &&
          approvedAmount > Number(existing[0].requested_amount)
        ) {
          return json({
            error: "Approved amount cannot exceed the requested additional allocation"
          }, 400);
        }

        const nextStatus = decision === "approve" ? "approved" : "rejected";

        const result = await sql`
          WITH target AS (
            SELECT *
            FROM activity_accountability_allocations
            WHERE organization_id = ${auth.organizationId}
              AND activity_id = ${activityId}::uuid
              AND id = ${allocationId}::uuid
              AND status = 'pending'
            FOR UPDATE
          ),
          changed AS (
            UPDATE activity_accountability_allocations a
            SET
              status = ${nextStatus},
              approved_amount = ${approvedAmount},
              reviewed_by_user_id = ${auth.user.id},
              reviewed_at = CURRENT_TIMESTAMP,
              review_reason = ${reviewReason}
            FROM target t
            WHERE a.organization_id = t.organization_id
              AND a.id = t.id
              AND a.activity_id = t.activity_id
            RETURNING a.*
          )
          SELECT * FROM changed
        `;

        if (result.length === 0) {
          return json({
            error: "The request is no longer pending or the activity is no longer eligible for an allocation decision"
          }, 409);
        }

        return json(result[0]);
      }
      // ============================================================
      // ACTIVITY ACCOUNTABILITY - SUBMIT SETTLEMENT
      // ============================================================

      const activitySettlementSubmitMatch = path.match(
        /^\/api\/activity-accountabilities\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\/settlement-submit$/
      );

      if (activitySettlementSubmitMatch && request.method === "POST") {
        const permission = await requirePermission("expenses.activity.settlement.submit");
        if (permission.error) return permission.error;
        const { auth } = permission;
        const activityId = activitySettlementSubmitMatch[1];

        const result = await sql`
          WITH parent AS (
            SELECT *
            FROM activity_accountabilities
            WHERE organization_id = ${auth.organizationId}
              AND id = ${activityId}::uuid
              AND status = 'in_progress'
            FOR UPDATE
          ),
          changed AS (
            UPDATE activity_accountabilities a
            SET
              status = 'settlement_submitted',
              settlement_submitted_by_user_id = ${auth.user.id},
              settlement_submitted_at = CURRENT_TIMESTAMP,
              updated_at = CURRENT_TIMESTAMP
            FROM parent p
            WHERE a.organization_id = p.organization_id
              AND a.id = p.id
            RETURNING a.*
          ),
          audit AS (
            INSERT INTO activity_accountability_audit_logs (
              organization_id, activity_id, actor_user_id, action,
              before_state, after_state, reason
            )
            SELECT
              changed.organization_id,
              changed.id,
              ${auth.user.id},
              'settlement_submitted',
              to_jsonb(parent),
              to_jsonb(changed),
              'Activity settlement submitted for review'
            FROM changed
            JOIN parent
              ON parent.organization_id = changed.organization_id
             AND parent.id = changed.id
            RETURNING id
          )
          SELECT changed.*
          FROM changed
          CROSS JOIN audit
        `;

        if (result.length === 0) {
          return json({ error: "Activity was not found or is not in progress" }, 409);
        }

        return json(result[0]);
      }

      // ============================================================
      // ACTIVITY ACCOUNTABILITY - VERIFY REIMBURSEMENT
      // ============================================================

      const activityReimbursementVerifyMatch = path.match(
        /^\/api\/activity-accountabilities\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\/reimbursement-verify$/
      );

      if (activityReimbursementVerifyMatch && request.method === "POST") {
        const permission = await requirePermission("expenses.activity.reimbursement.verify");
        if (permission.error) return permission.error;
        const { auth } = permission;
        const activityId = activityReimbursementVerifyMatch[1];

        const result = await sql`
          WITH parent AS (
            SELECT
              a.*,
              (
                SELECT COALESCE(SUM(amount), 0)
                FROM activity_accountability_cash_movements
                WHERE organization_id = a.organization_id
                  AND activity_id = a.id
                  AND movement_type = 'issue'
              ) AS total_issued,
              (
                SELECT COALESCE(SUM(amount), 0)
                FROM activity_accountability_cash_movements
                WHERE organization_id = a.organization_id
                  AND activity_id = a.id
                  AND movement_type = 'return'
              ) AS total_returned,
              (
                SELECT COALESCE(SUM(e.amount), 0)
                FROM activity_accountability_expenses l
                JOIN expenses e
                  ON e.organization_id = l.organization_id
                 AND e.id = l.expense_id
                WHERE l.organization_id = a.organization_id
                  AND l.activity_id = a.id
              ) AS total_spent
            FROM activity_accountabilities a
            WHERE a.organization_id = ${auth.organizationId}
              AND a.id = ${activityId}::uuid
              AND a.status = 'settlement_submitted'
            FOR UPDATE
          ),
          due AS (
            SELECT
              p.*,
              GREATEST(
                ROUND(p.total_spent + p.total_returned - p.total_issued, 2),
                0
              ) AS amount_due
            FROM parent p
          ),
          inserted AS (
            INSERT INTO activity_accountability_reimbursements (
              organization_id, activity_id, responsible_person_id,
              amount_due, currency, verified_by_user_id
            )
            SELECT
              d.organization_id,
              d.id,
              d.responsible_person_id,
              d.amount_due,
              d.currency,
              ${auth.user.id}
            FROM due d
            WHERE d.amount_due > 0
            RETURNING *
          ),
          audit AS (
            INSERT INTO activity_accountability_audit_logs (
              organization_id, activity_id, actor_user_id, action,
              before_state, after_state, reason
            )
            SELECT
              inserted.organization_id,
              inserted.activity_id,
              ${auth.user.id},
              'reimbursement_verified',
              to_jsonb(due),
              to_jsonb(inserted),
              'Reimbursement verified against activity settlement totals'
            FROM inserted
            JOIN due
              ON due.organization_id = inserted.organization_id
             AND due.id = inserted.activity_id
            RETURNING id
          )
          SELECT inserted.*
          FROM inserted
          CROSS JOIN audit
        `;

        if (result.length === 0) {
          return json({
            error: "Activity was not found, is not awaiting settlement review, or has no reimbursement due"
          }, 409);
        }

        return json(result[0], 201);
      }

      // ============================================================
      // ACTIVITY ACCOUNTABILITY - REVIEW SETTLEMENT
      // ============================================================

      const activitySettlementReviewMatch = path.match(
        /^\/api\/activity-accountabilities\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\/settlement-review$/
      );

      if (activitySettlementReviewMatch && request.method === "POST") {
        const permission = await requirePermission("expenses.activity.settlement.review");
        if (permission.error) return permission.error;
        const { auth } = permission;
        const activityId = activitySettlementReviewMatch[1];

        const result = await sql`
          WITH parent AS (
            SELECT *
            FROM activity_accountabilities
            WHERE organization_id = ${auth.organizationId}
              AND id = ${activityId}::uuid
              AND status = 'settlement_submitted'
            FOR UPDATE
          ),
          changed AS (
            UPDATE activity_accountabilities a
            SET
              status = 'settled',
              settlement_reviewed_by_user_id = ${auth.user.id},
              settlement_reviewed_at = CURRENT_TIMESTAMP,
              updated_at = CURRENT_TIMESTAMP
            FROM parent p
            WHERE a.organization_id = p.organization_id
              AND a.id = p.id
            RETURNING a.*
          ),
          audit AS (
            INSERT INTO activity_accountability_audit_logs (
              organization_id, activity_id, actor_user_id, action,
              before_state, after_state, reason
            )
            SELECT
              changed.organization_id,
              changed.id,
              ${auth.user.id},
              'settlement_reviewed',
              to_jsonb(parent),
              to_jsonb(changed),
              'Activity settlement reviewed and approved'
            FROM changed
            JOIN parent
              ON parent.organization_id = changed.organization_id
             AND parent.id = changed.id
            RETURNING id
          )
          SELECT changed.*
          FROM changed
          CROSS JOIN audit
        `;

        if (result.length === 0) {
          return json({
            error: "Activity was not found or is not awaiting settlement review"
          }, 409);
        }

        return json(result[0]);
      }
      // ============================================================
      // ============================================================
      // ACTIVITY ACCOUNTABILITY - RECORD REIMBURSEMENT PAYMENT
      // ============================================================

      const activityReimbursementPaymentMatch = path.match(
        /^\/api\/activity-accountabilities\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\/reimbursement-payments$/
      );

      if (activityReimbursementPaymentMatch && request.method === "POST") {
        const permission = await requirePermission("expenses.activity.reimbursement.pay");
        if (permission.error) return permission.error;

        const { auth } = permission;
        const activityId = activityReimbursementPaymentMatch[1];

        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "A valid JSON request body is required" }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "A JSON object is required" }, 400);
        }

        const amountInput = body.amount;
        const amountText = (
          typeof amountInput === "number" ||
          typeof amountInput === "string"
        )
          ? String(amountInput).trim()
          : "";

        if (!/^\d{1,12}(?:\.\d{1,2})?$/.test(amountText)) {
          return json({
            error: "amount must be a positive amount with no more than two decimal places"
          }, 400);
        }

        const amount = Number(amountText);

        if (
          !Number.isFinite(amount) ||
          amount <= 0 ||
          amount > 999999999999.99
        ) {
          return json({
            error: "amount must be a valid positive payment amount within the supported limit"
          }, 400);
        }

        let paymentDate = null;

        if (body.payment_date !== undefined && body.payment_date !== null && body.payment_date !== "") {
          if (
            typeof body.payment_date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(body.payment_date)
          ) {
            return json({ error: "payment_date must use YYYY-MM-DD format" }, 400);
          }

          const parsedDate = new Date(`${body.payment_date}T00:00:00.000Z`);

          if (
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== body.payment_date
          ) {
            return json({ error: "payment_date is not a valid calendar date" }, 400);
          }

          paymentDate = body.payment_date;
        }

        let paymentMethod = null;
        let paymentReference = null;

        if (body.payment_method !== undefined && body.payment_method !== null) {
          if (typeof body.payment_method !== "string") {
            return json({ error: "payment_method must be a string" }, 400);
          }

          paymentMethod = body.payment_method.trim();
        }

        if (body.payment_reference !== undefined && body.payment_reference !== null) {
          if (typeof body.payment_reference !== "string") {
            return json({ error: "payment_reference must be a string" }, 400);
          }

          paymentReference = body.payment_reference.trim();
        }

        if (paymentMethod && paymentMethod.length > 100) {
          return json({ error: "payment_method cannot exceed 100 characters" }, 400);
        }

        if (paymentReference && paymentReference.length > 500) {
          return json({ error: "payment_reference cannot exceed 500 characters" }, 400);
        }

        const transactionResults = await sql.transaction([
          sql`
            SELECT r.id
            FROM activity_accountability_reimbursements r
            JOIN activity_accountabilities a
              ON a.organization_id = r.organization_id
             AND a.id = r.activity_id
            WHERE r.organization_id = ${auth.organizationId}
              AND r.activity_id = ${activityId}::uuid
              AND a.status IN ('settled', 'closed')
            FOR UPDATE OF r
          `,
          sql`
            WITH parent AS MATERIALIZED (
              SELECT
                r.*,
                a.status AS activity_status
              FROM activity_accountability_reimbursements r
              JOIN activity_accountabilities a
                ON a.organization_id = r.organization_id
               AND a.id = r.activity_id
              WHERE r.organization_id = ${auth.organizationId}
                AND r.activity_id = ${activityId}::uuid
                AND a.status IN ('settled', 'closed')
            ),
            payment_totals AS (
              SELECT
                p.organization_id,
                p.id AS reimbursement_id,
                COALESCE(SUM(existing.amount), 0::numeric) AS total_paid
              FROM parent p
              LEFT JOIN activity_accountability_reimbursement_payments existing
                ON existing.organization_id = p.organization_id
               AND existing.reimbursement_id = p.id
              GROUP BY p.organization_id, p.id
            ),
            decision AS (
              SELECT
                p.*,
                totals.total_paid,
                GREATEST(
                  p.amount_due - totals.total_paid,
                  0
                )::numeric(14,2) AS outstanding_balance
              FROM parent p
              JOIN payment_totals totals
                ON totals.organization_id = p.organization_id
               AND totals.reimbursement_id = p.id
            ),
            inserted AS (
              INSERT INTO activity_accountability_reimbursement_payments (
                organization_id,
                reimbursement_id,
                amount,
                currency,
                payment_date,
                payment_method,
                payment_reference,
                recorded_by_user_id
              )
              SELECT
                d.organization_id,
                d.id,
                ${amountText}::numeric(14,2),
                d.currency,
                COALESCE(${paymentDate}::date, CURRENT_DATE),
                ${paymentMethod},
                ${paymentReference},
                ${auth.user.id}
              FROM decision d
              WHERE d.outstanding_balance > 0
                AND ${amountText}::numeric(14,2) <= d.outstanding_balance
              RETURNING *
            ),
            audit AS (
              INSERT INTO activity_accountability_audit_logs (
                organization_id,
                activity_id,
                actor_user_id,
                action,
                before_state,
                after_state,
                reason
              )
              SELECT
                inserted.organization_id,
                decision.activity_id,
                ${auth.user.id},
                'reimbursement_payment_recorded',
                to_jsonb(decision),
                to_jsonb(inserted),
                'Reimbursement payment recorded; no new expense created'
              FROM inserted
              JOIN decision
                ON decision.organization_id = inserted.organization_id
               AND decision.id = inserted.reimbursement_id
              RETURNING id
            )
            SELECT
              inserted.*,
              decision.amount_due,
              decision.total_paid AS total_paid_before,
              decision.outstanding_balance AS outstanding_balance_before,
              CASE
                WHEN inserted.id IS NOT NULL
                  THEN (decision.total_paid + inserted.amount)::numeric(14,2)
                ELSE decision.total_paid
              END AS total_paid,
              CASE
                WHEN inserted.id IS NOT NULL
                  THEN (decision.outstanding_balance - inserted.amount)::numeric(14,2)
                ELSE decision.outstanding_balance
              END AS remaining_balance,
              (inserted.id IS NOT NULL) AS payment_recorded
            FROM decision
            LEFT JOIN inserted
              ON inserted.organization_id = decision.organization_id
             AND inserted.reimbursement_id = decision.id
            CROSS JOIN (
              SELECT COUNT(*) FROM audit
            ) AS audit_guard
          `
        ]);

        const result = transactionResults[1] || [];

        if (result.length === 0) {
          return json({
            error: "A verified reimbursement for this activity was not found, or the activity has not reached settlement"
          }, 409);
        }

        const paymentResult = result[0];

        if (!paymentResult.payment_recorded) {
          return json({
            error: "Payment exceeds the outstanding reimbursement balance",
            amount_due: paymentResult.amount_due,
            total_paid: paymentResult.total_paid,
            outstanding_balance: paymentResult.outstanding_balance_before
          }, 409);
        }

        return json(paymentResult, 201);
      }
      // ACTIVITY ACCOUNTABILITY - CLOSE
      const activityCloseMatch = path.match(/^\/api\/activity-accountabilities\/([^/]+)\/close$/);

      if (activityCloseMatch && request.method === "POST") {
        const permission = await requirePermission("expenses.activity.close");
        if (permission.error) return permission.error;

        const { auth } = permission;
        const activityId = activityCloseMatch[1];

        const result = await sql`
          WITH parent AS (
            SELECT *
            FROM activity_accountabilities
            WHERE organization_id = ${auth.organizationId}
              AND id = ${activityId}::uuid
              AND status = 'settled'
            FOR UPDATE
          ),
          updated AS (
            UPDATE activity_accountabilities AS a
            SET
              status = 'closed',
              closed_by_user_id = ${auth.user.id},
              closed_at = CURRENT_TIMESTAMP,
              updated_at = CURRENT_TIMESTAMP
            FROM parent
            WHERE a.organization_id = parent.organization_id
              AND a.id = parent.id
            RETURNING a.*
          ),
          audit AS (
            INSERT INTO activity_accountability_audit_logs (
              organization_id,
              activity_id,
              actor_user_id,
              action,
              before_state,
              after_state,
              reason
            )
            SELECT
              updated.organization_id,
              updated.id,
              ${auth.user.id},
              'activity_closed',
              to_jsonb(parent),
              to_jsonb(updated),
              'Activity closed after settlement review.'
            FROM updated
            JOIN parent
              ON parent.organization_id = updated.organization_id
             AND parent.id = updated.id
            RETURNING id
          )
          SELECT updated.*
          FROM updated
          CROSS JOIN audit
        `;

        if (!result.length) {
          return json({ error: "Activity not found or is not settled." }, 409);
        }

        return json(result[0]);
      }

      // ACTIVITY ACCOUNTABILITY - ARCHIVE
      const activityArchiveMatch = path.match(/^\/api\/activity-accountabilities\/([^/]+)\/archive$/);

      if (activityArchiveMatch && request.method === "POST") {
        const permission = await requirePermission("expenses.activity.archive");
        if (permission.error) return permission.error;

        const { auth } = permission;
        const activityId = activityArchiveMatch[1];

        const result = await sql`
          WITH parent AS (
            SELECT *
            FROM activity_accountabilities
            WHERE organization_id = ${auth.organizationId}
              AND id = ${activityId}::uuid
              AND status = 'closed'
            FOR UPDATE
          ),
          updated AS (
            UPDATE activity_accountabilities AS a
            SET
              status = 'archived',
              updated_at = CURRENT_TIMESTAMP
            FROM parent
            WHERE a.organization_id = parent.organization_id
              AND a.id = parent.id
            RETURNING a.*
          ),
          audit AS (
            INSERT INTO activity_accountability_audit_logs (
              organization_id,
              activity_id,
              actor_user_id,
              action,
              before_state,
              after_state,
              reason
            )
            SELECT
              updated.organization_id,
              updated.id,
              ${auth.user.id},
              'activity_archived',
              to_jsonb(parent),
              to_jsonb(updated),
              'Closed activity archived; records retained.'
            FROM updated
            JOIN parent
              ON parent.organization_id = updated.organization_id
             AND parent.id = updated.id
            RETURNING id
          )
          SELECT updated.*
          FROM updated
          CROSS JOIN audit
        `;

        if (!result.length) {
          return json({ error: "Activity not found or is not closed." }, 409);
        }

        return json(result[0]);
      }
      // EXPENSES - GET
      // ============================================================

      if (
        path === "/api/expenses" &&
        request.method === "GET"
      ) {

        const permission = await requirePermission("expenses.view");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const rows = await sql`
          SELECT
            id,
            category,
            description,
            amount,
            currency,
            expense_date,
            payment_method,
            created_at
          FROM expenses
          WHERE organization_id = ${auth.organizationId}
          ORDER BY
            expense_date DESC NULLS LAST,
            created_at DESC
        `;

        return json(rows);
      }

      // ============================================================
      // EXPENSES - POST
      // ============================================================

      if (
        path === "/api/expenses" &&
        request.method === "POST"
      ) {

        const permission = await requirePermission("expenses.create");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const body = await request.json();

        const result = await sql`
          INSERT INTO expenses (
            organization_id,
            category,
            description,
            amount,
            currency,
            expense_date,
            payment_method
          )
          VALUES (
            ${auth.organizationId},
            ${body.category || "General"},
            ${body.description || null},
            ${Number(body.amount ?? 0)},
            COALESCE(
              NULLIF(UPPER(TRIM(${body.currency || null})), ''),
              (
                SELECT currency
                FROM organizations
                WHERE id = ${auth.organizationId}
              ),
              'USD'
            ),
            ${body.expense_date || null},
            ${body.payment_method || null}
          )
          RETURNING *
        `;

        return json(
          result[0],
          201
        );
      }

      const expenseIdMatch = path.match(
        /^\/api\/expenses\/([^/]+)$/
      );

      // ============================================================
      // EXPENSES - PUT
      // ============================================================

      if (
        expenseIdMatch &&
        request.method === "PUT"
      ) {

        const permission = await requirePermission("expenses.update");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const id = expenseIdMatch[1];

        const linkedActivityExpense = await sql`
          SELECT activity_id
          FROM activity_accountability_expenses
          WHERE organization_id = ${auth.organizationId}
            AND expense_id = ${id}::uuid
          LIMIT 1
        `;

        if (linkedActivityExpense.length > 0) {
          return json({
            error: "This expense is linked to an Activity Accountability record and cannot be edited through the ordinary Expenses workflow."
          }, 409);
        }

        const body = await request.json();

        const result = await sql`
          UPDATE expenses
          SET
            category = COALESCE(
              ${body.category ?? null},
              category
            ),

            description = COALESCE(
              ${body.description ?? null},
              description
            ),

            amount = COALESCE(
              ${body.amount ?? null},
              amount
            ),

            expense_date = COALESCE(
              ${body.expense_date ?? null},
              expense_date
            ),

            payment_method = COALESCE(
              ${body.payment_method ?? null},
              payment_method
            ),

            currency = COALESCE(
              ${body.currency ?? null},
              currency
            ),

            updated_at = CURRENT_TIMESTAMP

          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}

          RETURNING *
        `;

        if (result.length === 0) {
          return json(
            { error: "Expense not found" },
            404
          );
        }

        return json(result[0]);
      }

      // ============================================================
      // EXPENSES - DELETE
      // ============================================================

      if (
        expenseIdMatch &&
        request.method === "DELETE"
      ) {

        const permission = await requirePermission("expenses.delete");
        if (permission.error) return permission.error;
        const { auth } = permission;

        const id = expenseIdMatch[1];

        const linkedActivityExpense = await sql`
          SELECT activity_id
          FROM activity_accountability_expenses
          WHERE organization_id = ${auth.organizationId}
            AND expense_id = ${id}::uuid
          LIMIT 1
        `;

        if (linkedActivityExpense.length > 0) {
          return json({
            error: "This expense is linked to an Activity Accountability record and cannot be deleted through the ordinary Expenses workflow."
          }, 409);
        }

        await sql`
          DELETE FROM expenses
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
        `;

        return json({
          success: true,
        });
      }

      // ============================================================
      // BUDGETS - GET
      // ============================================================

      if (
        path === "/api/budgets" &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("budgets.view");

        if (permission.error) return permission.error;

        const { auth } = permission;

        const rows = await sql`
          SELECT
            id,
            organization_id,
            category,
            allocated,
            period,
            description,
            created_at,
            updated_at
          FROM budgets
          WHERE organization_id = ${auth.organizationId}
          ORDER BY created_at DESC
        `;

        return json(rows);
      }

      // ============================================================
      // BUDGETS - POST
      // ============================================================

      if (
        path === "/api/budgets" &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("budgets.create");

        if (permission.error) return permission.error;

        const { auth } = permission;

        const body = await request.json();

        const result = await sql`
          INSERT INTO budgets (
            organization_id,
            category,
            allocated,
            period,
            description
          )
          VALUES (
            ${auth.organizationId},
            ${body.category || "General"},
            ${Number(body.allocated ?? 0)},
            ${body.period || "monthly"},
            ${body.description || null}
          )
          RETURNING *
        `;

        return json(
          result[0],
          201
        );
      }

      const budgetIdMatch = path.match(
        /^\/api\/budgets\/([^/]+)$/
      );

      // ============================================================
      // BUDGETS - PUT
      // ============================================================

      if (
        budgetIdMatch &&
        request.method === "PUT"
      ) {
        const permission = await requirePermission("budgets.update");

        if (permission.error) return permission.error;

        const { auth } = permission;

        const id = budgetIdMatch[1];

        const body = await request.json();

        const result = await sql`
          UPDATE budgets
          SET
            category = COALESCE(
              ${body.category ?? null},
              category
            ),

            allocated = COALESCE(
              ${
                body.allocated !== undefined
                  ? Number(body.allocated)
                  : null
              },
              allocated
            ),

            period = COALESCE(
              ${body.period ?? null},
              period
            ),

            description = COALESCE(
              ${body.description ?? null},
              description
            ),

            updated_at = NOW()

          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}

          RETURNING *
        `;

        if (result.length === 0) {
          return json(
            { error: "Budget not found" },
            404
          );
        }

        return json(result[0]);
      }

      // ============================================================
      // BUDGETS - DELETE
      // ============================================================

      if (
        budgetIdMatch &&
        request.method === "DELETE"
      ) {
        const permission = await requirePermission("budgets.delete");

        if (permission.error) return permission.error;

        const { auth } = permission;

        const id = budgetIdMatch[1];

        const result = await sql`
          DELETE FROM budgets
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
          RETURNING id
        `;

        if (result.length === 0) {
          return json(
            { error: "Budget not found" },
            404
          );
        }

        return json({
          success: true,
        });
      }

      // ============================================================
      // ============================================================
      // BANK ACCOUNTS - LIST AND CREATE
      // ============================================================

      if (
        path === "/api/bank-accounts" &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("bank_accounts.view");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const rows = await sql`
          SELECT
            id,
            organization_id,
            account_name,
            bank_name,
            account_number_masked,
            account_number_last4,
            currency,
            opening_balance,
            opening_balance_date,
            is_active,
            notes,
            created_at,
            updated_at
          FROM bank_accounts
          WHERE organization_id = ${auth.organizationId}
          ORDER BY is_active DESC, account_name ASC
        `;

        return json({ accounts: rows });
      }

      if (
        path === "/api/bank-accounts" &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("bank_accounts.create");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const body = await request.json();

        const accountName = String(body.account_name || "").trim();
        const bankName = String(body.bank_name || "").trim();
        const currencyInput = String(body.currency || "").trim().toUpperCase();
        const maskedAccountNumber =
          body.account_number_masked === undefined ||
          body.account_number_masked === null ||
          body.account_number_masked === ""
            ? null
            : String(body.account_number_masked).trim();

        const last4 = body.account_number_last4
          ? String(body.account_number_last4).trim()
          : null;
        const openingBalance =
          body.opening_balance === undefined ||
          body.opening_balance === null ||
          body.opening_balance === ""
            ? null
            : Number(body.opening_balance);
        const openingDate = body.opening_balance_date || null;

        if (!accountName || !bankName) {
          return json(
            { error: "Account name and bank name are required" },
            400
          );
        }

        if (accountName.length > 120 || bankName.length > 120) {
          return json(
            { error: "Account name and bank name cannot exceed 120 characters" },
            400
          );
        }

        const organizationRows = await sql`
          SELECT currency
          FROM organizations
          WHERE id = ${auth.organizationId}
          LIMIT 1
        `;

        if (organizationRows.length === 0) {
          return json({ error: "Organization not found" }, 404);
        }

        const currency =
          currencyInput || String(organizationRows[0].currency || "USD").toUpperCase();

        if (!/^[A-Z]{3}$/.test(currency)) {
          return json({ error: "Currency must be a valid three-letter code" }, 400);
        }

        if (maskedAccountNumber !== null) {
          const visibleDigits = maskedAccountNumber.replace(/\D/g, "");
          const hasMaskCharacter = /[*xX#]/.test(maskedAccountNumber);
          const hasInvalidCharacter = /[^0-9* xX#]/.test(maskedAccountNumber);

          if (
            maskedAccountNumber.length > 32 ||
            visibleDigits.length > 4 ||
            !hasMaskCharacter ||
            hasInvalidCharacter
          ) {
            return json(
              { error: "Account number must be masked, contain no more than four visible digits, and use only supported masking characters" },
              400
            );
          }
        }
        if (last4 !== null && !/^[0-9]{4}$/.test(last4)) {
          return json({ error: "Account last four digits must contain exactly four digits" }, 400);
        }

        if (
          openingBalance !== null &&
          !Number.isFinite(openingBalance)
        ) {
          return json({ error: "Opening balance must be a valid number" }, 400);
        }

        if (
          (openingBalance === null && openingDate) ||
          (openingBalance !== null && !openingDate)
        ) {
          return json(
            { error: "Opening balance and opening balance date must be provided together" },
            400
          );
        }

        if (openingDate) {
          const dateText = String(openingDate);
          const parsedDate = new Date(`${dateText}T00:00:00.000Z`);

          if (
            !/^\d{4}-\d{2}-\d{2}$/.test(dateText) ||
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== dateText
          ) {
            return json(
              { error: "Opening balance date must be a real date in YYYY-MM-DD format" },
              400
            );
          }
        }

        const result = await sql`
          INSERT INTO bank_accounts (
            organization_id,
            account_name,
            bank_name,
            account_number_masked,
            account_number_last4,
            currency,
            opening_balance,
            opening_balance_date,
            notes
          )
          VALUES (
            ${auth.organizationId},
            ${accountName},
            ${bankName},
            ${maskedAccountNumber},
            ${last4},
            ${currency},
            ${openingBalance},
            ${openingDate},
            ${body.notes || null}
          )
          RETURNING *
        `;

        return json(result[0], 201);
      }

      // ============================================================
      // ============================================================
      // BANK ACCOUNTS - UPDATE
      // ============================================================

      const bankAccountIdMatch = path.match(
        /^\/api\/bank-accounts\/([^/]+)$/
      );

      if (
        bankAccountIdMatch &&
        request.method === "PUT"
      ) {
        const permission = await requirePermission("bank_accounts.update");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const id = bankAccountIdMatch[1];
        const body = await request.json();

        const newCurrency =
          body.currency === undefined
            ? null
            : String(body.currency).trim().toUpperCase();

        if (
          newCurrency !== null &&
          !/^[A-Z]{3}$/.test(newCurrency)
        ) {
          return json({ error: "Currency must be a valid three-letter code" }, 400);
        }

        const maskedAccountNumber =
          body.account_number_masked === undefined
            ? undefined
            : body.account_number_masked === null ||
              body.account_number_masked === ""
              ? null
              : String(body.account_number_masked).trim();

        if (maskedAccountNumber !== undefined && maskedAccountNumber !== null) {
          const visibleDigits = maskedAccountNumber.replace(/\D/g, "");
          const hasMaskCharacter = /[*xX#]/.test(maskedAccountNumber);
          const hasInvalidCharacter = /[^0-9* xX#]/.test(maskedAccountNumber);

          if (
            maskedAccountNumber.length > 32 ||
            visibleDigits.length > 4 ||
            !hasMaskCharacter ||
            hasInvalidCharacter
          ) {
            return json(
              { error: "Account number must be masked, contain no more than four visible digits, and use only supported masking characters" },
              400
            );
          }
        }
        const last4 =
          body.account_number_last4 === undefined
            ? null
            : body.account_number_last4 === ""
              ? null
              : String(body.account_number_last4).trim();

        if (last4 !== null && !/^[0-9]{4}$/.test(last4)) {
          return json({ error: "Account last four digits must contain exactly four digits" }, 400);
        }

        if (
          body.opening_balance !== undefined &&
          body.opening_balance !== null &&
          body.opening_balance !== "" &&
          !Number.isFinite(Number(body.opening_balance))
        ) {
          return json({ error: "Opening balance must be a valid number" }, 400);
        }

        const openingBalance =
          body.opening_balance === undefined
            ? null
            : body.opening_balance === null || body.opening_balance === ""
              ? null
              : Number(body.opening_balance);

        const openingDate =
          body.opening_balance_date === undefined
            ? null
            : body.opening_balance_date || null;

        if (openingDate) {
          const dateText = String(openingDate);
          const parsedDate = new Date(`${dateText}T00:00:00.000Z`);

          if (
            !/^\d{4}-\d{2}-\d{2}$/.test(dateText) ||
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== dateText
          ) {
            return json(
              { error: "Opening balance date must be a real date in YYYY-MM-DD format" },
              400
            );
          }
        }

        if (
          body.account_name !== undefined &&
          !String(body.account_name).trim()
        ) {
          return json({ error: "Account name cannot be blank" }, 400);
        }

        if (
          body.bank_name !== undefined &&
          !String(body.bank_name).trim()
        ) {
          return json({ error: "Bank name cannot be blank" }, 400);
        }

        if (
          (body.account_name !== undefined &&
            String(body.account_name).trim().length > 120) ||
          (body.bank_name !== undefined &&
            String(body.bank_name).trim().length > 120)
        ) {
          return json(
            { error: "Account name and bank name cannot exceed 120 characters" },
            400
          );
        }

        const lockAccount = sql`
          SELECT id
          FROM bank_accounts
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
          FOR UPDATE
        `;

        const updateAccount = sql`
          WITH account_usage AS (
            SELECT
              ba.currency,
              EXISTS (
                SELECT 1
                FROM bank_transactions bt
                WHERE bt.organization_id = ${auth.organizationId}
                  AND bt.bank_account_id = ba.id
              ) AS has_transactions,
              EXISTS (
                SELECT 1
                FROM bank_statements bs
                WHERE bs.organization_id = ${auth.organizationId}
                  AND bs.bank_account_id = ba.id
              ) AS has_statements
            FROM bank_accounts ba
            WHERE ba.id = ${id}
              AND ba.organization_id = ${auth.organizationId}
          ),
          updated AS (
            UPDATE bank_accounts ba
            SET
              account_name = COALESCE(
                ${body.account_name !== undefined ? String(body.account_name).trim() : null},
                ba.account_name
              ),
              bank_name = COALESCE(
                ${body.bank_name !== undefined ? String(body.bank_name).trim() : null},
                ba.bank_name
              ),
              account_number_masked = CASE
                WHEN ${body.account_number_masked !== undefined}
                THEN ${maskedAccountNumber}
                ELSE ba.account_number_masked
              END,
              account_number_last4 = CASE
                WHEN ${body.account_number_last4 !== undefined}
                THEN ${last4}
                ELSE ba.account_number_last4
              END,
              currency = COALESCE(${newCurrency}, ba.currency),
              opening_balance = CASE
                WHEN ${body.opening_balance !== undefined}
                THEN ${openingBalance}
                ELSE ba.opening_balance
              END,
              opening_balance_date = CASE
                WHEN ${body.opening_balance_date !== undefined}
                THEN ${openingDate}
                ELSE ba.opening_balance_date
              END,
              notes = CASE
                WHEN ${body.notes !== undefined}
                THEN ${body.notes || null}
                ELSE ba.notes
              END,
              updated_at = NOW()
            FROM account_usage au
            WHERE ba.id = ${id}
              AND ba.organization_id = ${auth.organizationId}
              AND (
                ${newCurrency}::text IS NULL
                OR ${newCurrency}::text = au.currency
                OR (
                  au.has_transactions = FALSE
                  AND au.has_statements = FALSE
                )
              )
              AND (
                (
                  CASE
                    WHEN ${body.opening_balance !== undefined}
                    THEN ${openingBalance}
                    ELSE ba.opening_balance
                  END
                ) IS NULL
                =
                (
                  CASE
                    WHEN ${body.opening_balance_date !== undefined}
                    THEN ${openingDate}::date
                    ELSE ba.opening_balance_date
                  END
                ) IS NULL
              )
            RETURNING ba.*
          )
          SELECT
            CASE
              WHEN NOT EXISTS (SELECT 1 FROM account_usage)
                THEN 'not_found'
              WHEN ${newCurrency}::text IS NOT NULL
                AND ${newCurrency}::text <> (
                  SELECT currency FROM account_usage
                )
                AND (
                  (SELECT has_transactions FROM account_usage)
                  OR
                  (SELECT has_statements FROM account_usage)
                )
                THEN 'currency_in_use'
              WHEN NOT EXISTS (SELECT 1 FROM updated)
                THEN 'invalid_opening_balance_pair'
              ELSE 'updated'
            END AS result_status,
            (SELECT to_jsonb(updated) FROM updated) AS account
        `;

        const transactionResults = await sql.transaction([
          lockAccount,
          updateAccount
        ]);

        const result = transactionResults[1] || [];

        if (result.length === 0) {
          return json({ error: "Bank account not found" }, 404);
        }

        if (result[0].result_status === "not_found") {
          return json({ error: "Bank account not found" }, 404);
        }

        if (result[0].result_status === "currency_in_use") {
          return json(
            { error: "Currency cannot be changed after transactions or statements have been recorded" },
            409
          );
        }

        if (result[0].result_status !== "updated" || !result[0].account) {
          return json(
            { error: "Opening balance and opening balance date must be provided together" },
            400
          );
        }

        return json(result[0].account);
      }
      // BANK ACCOUNTS - ACTIVATE / DEACTIVATE
      // ============================================================

      if (
        bankAccountIdMatch &&
        request.method === "PATCH"
      ) {
        const permission = await requirePermission("bank_accounts.status.update");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const id = bankAccountIdMatch[1];
        const body = await request.json();

        if (typeof body.is_active !== "boolean") {
          return json(
            { error: "is_active must be true or false" },
            400
          );
        }

        const lockAccount = sql`
          SELECT id
          FROM bank_accounts
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
          FOR UPDATE
        `;

        const updateAccount = sql`
          UPDATE bank_accounts
          SET
            is_active = ${body.is_active},
            updated_at = NOW()
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
          RETURNING *
        `;

        const transactionResults = await sql.transaction([
          lockAccount,
          updateAccount
        ]);

        const result = transactionResults[1] || [];

        if (result.length === 0) {
          return json({ error: "Bank account not found" }, 404);
        }

        return json(result[0]);
      }

      // ============================================================

      // ============================================================
      // BANK TRANSACTIONS - GET

      if (
        (path === "/api/bank-transactions" ||
          path === "/api/bank-reconciliation") &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("bank_transactions.view");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const rows = await sql`
          SELECT
            bt.id,
            bt.organization_id,
            bt.transaction_date,
            bt.description,
            bt.reference,
            bt.amount,
            bt.type,
            bt.status,
            bt.bank_name,
            bt.bank_account_id,
            bt.currency,
            ba.account_name AS bank_account_name,
            bt.notes,
            bt.created_at,
            bt.updated_at
          FROM bank_transactions bt
          LEFT JOIN bank_accounts ba
            ON ba.id = bt.bank_account_id
           AND ba.organization_id = bt.organization_id
          WHERE bt.organization_id = ${auth.organizationId}
          ORDER BY
            bt.transaction_date DESC NULLS LAST,
            bt.created_at DESC
        `;

        return json(rows);
      }

      // ============================================================
      // BANK TRANSACTIONS - CREATE
      // ============================================================

      if (
        path === "/api/bank-transactions" &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("bank_transactions.create");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const body = await request.json();

        const description = String(body.description || "").trim();
        const reference = String(body.reference || "").trim() || null;
        const amountText = String(body.amount ?? "").trim();

        if (!/^\d+(?:\.\d{1,2})?$/.test(amountText)) {
          return json({
            error: "Amount must be a positive number with no more than two decimal places"
          }, 400);
        }

        const amount = Number(amountText);
        const type = String(body.type || "expense").trim().toLowerCase();
        const bankAccountId = String(body.bank_account_id || "").trim();
        const transactionDate = String(
          body.transaction_date || new Date().toISOString().slice(0, 10)
        );

        const parsedDate = new Date(`${transactionDate}T00:00:00.000Z`);

        if (!description) {
          return json({ error: "Description is required" }, 400);
        }

        if (!Number.isFinite(amount) || amount <= 0) {
          return json({ error: "Amount must be greater than zero" }, 400);
        }

        if (!["income", "expense"].includes(type)) {
          return json(
            { error: "New transactions must be income or expense. Use the transfer workflow for transfers." },
            400
          );
        }

        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(transactionDate) ||
          Number.isNaN(parsedDate.getTime()) ||
          parsedDate.toISOString().slice(0, 10) !== transactionDate
        ) {
          return json({ error: "A valid transaction date is required" }, 400);
        }

        if (!bankAccountId) {
          return json({ error: "Select a bank account" }, 400);
        }

        const lockAccount = sql`
          SELECT id
          FROM bank_accounts
          WHERE id = ${bankAccountId}
            AND organization_id = ${auth.organizationId}
          FOR UPDATE
        `;

        const insertTransaction = sql`
          INSERT INTO bank_transactions (
            organization_id,
            transaction_date,
            description,
            reference,
            amount,
            type,
            status,
            bank_name,
            bank_account_id,
            currency,
            notes
          )
          SELECT
            ${auth.organizationId},
            ${transactionDate},
            ${description},
            ${reference},
            ${amount},
            ${type},
            'pending',
            ba.bank_name,
            ba.id,
            ba.currency,
            ${String(body.notes || "").trim() || null}
          FROM bank_accounts ba
          WHERE ba.id = ${bankAccountId}
            AND ba.organization_id = ${auth.organizationId}
            AND ba.is_active = TRUE
          RETURNING *
        `;

        const transactionResults = await sql.transaction([
          lockAccount,
          insertTransaction
        ]);

        const result = transactionResults[1] || [];

        if (result.length === 0) {
          return json(
            { error: "The selected bank account does not exist or is inactive" },
            400
          );
        }

        return json(result[0], 201);
      }

      const bankTxIdMatch = path.match(
        /^\/api\/bank-transactions\/([^/]+)$/
      );

      // ============================================================
      // ============================================================
      // BANK TRANSACTIONS - UPDATE
      // ============================================================

      if (
        bankTxIdMatch &&
        request.method === "PUT"
      ) {
        const permission = await requirePermission("bank_transactions.update");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const id = bankTxIdMatch[1];
        const body = await request.json();

        const existingRows = await sql`
          SELECT *
          FROM bank_transactions
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (existingRows.length === 0) {
          return json({ error: "Transaction not found" }, 404);
        }

        const existing = existingRows[0];

        const description =
          body.description === undefined
            ? existing.description
            : String(body.description || "").trim();

        const reference =
          body.reference === undefined
            ? existing.reference
            : String(body.reference || "").trim() || null;

        const amountText =
          body.amount === undefined
            ? String(existing.amount)
            : String(body.amount).trim();

        if (!/^\d+(?:\.\d{1,2})?$/.test(amountText)) {
          return json({
            error: "Amount must be a positive number with no more than two decimal places"
          }, 400);
        }

        const amount = Number(amountText);

        const type =
          body.type === undefined
            ? existing.type
            : String(body.type).trim().toLowerCase();

        const transactionDate =
          body.transaction_date === undefined
            ? String(existing.transaction_date).slice(0, 10)
            : String(body.transaction_date);

        const bankAccountId =
          body.bank_account_id === undefined
            ? existing.bank_account_id
            : String(body.bank_account_id || "").trim();

        const parsedDate = new Date(`${transactionDate}T00:00:00.000Z`);

        if (!description) {
          return json({ error: "Description is required" }, 400);
        }

        if (!Number.isFinite(amount) || amount <= 0) {
          return json({ error: "Amount must be greater than zero" }, 400);
        }

        if (!["income", "expense"].includes(type)) {
          return json(
            { error: "Transactions must be income or expense. Use the transfer workflow for transfers." },
            400
          );
        }

        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(transactionDate) ||
          Number.isNaN(parsedDate.getTime()) ||
          parsedDate.toISOString().slice(0, 10) !== transactionDate
        ) {
          return json({ error: "A valid transaction date is required" }, 400);
        }

        if (!bankAccountId) {
          return json({ error: "Select a bank account" }, 400);
        }

        const expectedNotes =
          body.notes === undefined
            ? existing.notes
            : String(body.notes || "").trim() || null;

        // Lock original and destination accounts in a stable order.
        const lockAccounts = sql`
          SELECT id
          FROM bank_accounts
          WHERE organization_id = ${auth.organizationId}
            AND id IN (
              ${existing.bank_account_id},
              ${bankAccountId}
            )
          ORDER BY id
          FOR UPDATE
        `;

        const updateQuery = sql`
          WITH locked_transaction AS MATERIALIZED (
            SELECT bt.*
            FROM bank_transactions bt
            WHERE bt.id = ${id}
              AND bt.organization_id = ${auth.organizationId}
              AND bt.bank_account_id
                    IS NOT DISTINCT FROM ${existing.bank_account_id}
            FOR UPDATE
          ),

          active_target AS MATERIALIZED (
            SELECT
              ba.id,
              ba.bank_name,
              ba.currency
            FROM bank_accounts ba
            WHERE ba.id = ${bankAccountId}
              AND ba.organization_id = ${auth.organizationId}
              AND ba.is_active = TRUE
          ),

          updated AS (
            UPDATE bank_transactions bt
            SET
              transaction_date = ${transactionDate},
              description = ${description},
              reference = ${reference},
              amount = ${amount},
              type = ${type},
              bank_name = account.bank_name,
              bank_account_id = account.id,
              currency = account.currency,
              notes = ${expectedNotes},
              updated_at = NOW()
            FROM locked_transaction lt
            CROSS JOIN active_target account
            WHERE bt.id = lt.id
              AND lt.status <> 'reconciled'

              -- Reject stale edits using the original values.
              AND lt.transaction_date
                    IS NOT DISTINCT FROM ${existing.transaction_date}
              AND lt.description
                    IS NOT DISTINCT FROM ${existing.description}
              AND lt.reference
                    IS NOT DISTINCT FROM ${existing.reference}
              AND lt.amount
                    IS NOT DISTINCT FROM ${existing.amount}
              AND lt.type
                    IS NOT DISTINCT FROM ${existing.type}
              AND lt.bank_account_id
                    IS NOT DISTINCT FROM ${existing.bank_account_id}
              AND lt.notes
                    IS NOT DISTINCT FROM ${existing.notes}

              -- Never edit a transaction that has allocations.
              AND NOT EXISTS (
                SELECT 1
                FROM bank_transaction_matches m
                WHERE m.organization_id = ${auth.organizationId}
                  AND m.bank_transaction_id = lt.id
              )
            RETURNING bt.*
          )

          SELECT * FROM updated
        `;

        const transactionResults = await sql.transaction([
          lockAccounts,
          updateQuery
        ]);

        const updatedRows = transactionResults[1] || [];

        if (updatedRows.length > 0) {
          return json(updatedRows[0]);
        }

        // The update did not happen. Inspect the current state to
        // return the correct conflict without misreporting success.
        const currentRows = await sql`
          SELECT
            bt.id,
            bt.status,
            bt.bank_account_id,
            EXISTS (
              SELECT 1
              FROM bank_transaction_matches m
              WHERE m.organization_id = bt.organization_id
                AND m.bank_transaction_id = bt.id
            ) AS is_matched
          FROM bank_transactions bt
          WHERE bt.id = ${id}
            AND bt.organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (currentRows.length === 0) {
          return json({ error: "Transaction not found" }, 404);
        }

        const current = currentRows[0];

        if (current.is_matched || current.status === "reconciled") {
          return json(
            { error: "Matched or reconciled transactions cannot be edited. Remove the match through the reconciliation workflow first." },
            409
          );
        }

        const targetRows = await sql`
          SELECT id
          FROM bank_accounts
          WHERE id = ${bankAccountId}
            AND organization_id = ${auth.organizationId}
            AND is_active = TRUE
          LIMIT 1
        `;

        if (targetRows.length === 0) {
          return json(
            { error: "The selected bank account does not exist or is inactive" },
            400
          );
        }

        return json({
          error: "Transaction changed while it was being edited. Reload the transaction and try again."
        }, 409);
      }
      // BANK TRANSACTIONS - DELETE
      // ============================================================

      if (
        bankTxIdMatch &&
        request.method === "DELETE"
      ) {
        const permission = await requirePermission("bank_transactions.delete");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const id = bankTxIdMatch[1];

        const existingRows = await sql`
          SELECT id, status, bank_account_id
          FROM bank_transactions
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (existingRows.length === 0) {
          return json({ error: "Transaction not found" }, 404);
        }

        const existing = existingRows[0];

        // Serialize deletion with matching operations on this account.
        const lockAccount = sql`
          SELECT id
          FROM bank_accounts
          WHERE id = ${existing.bank_account_id}
            AND organization_id = ${auth.organizationId}
          FOR UPDATE
        `;

        const deleteQuery = sql`
          WITH locked_transaction AS MATERIALIZED (
            SELECT bt.id, bt.status
            FROM bank_transactions bt
            WHERE bt.id = ${id}
              AND bt.organization_id = ${auth.organizationId}
              AND bt.bank_account_id
                    IS NOT DISTINCT FROM ${existing.bank_account_id}
            FOR UPDATE
          ),

          deleted AS (
            DELETE FROM bank_transactions bt
            USING locked_transaction lt
            WHERE bt.id = lt.id
              AND lt.status <> 'reconciled'
              AND NOT EXISTS (
                SELECT 1
                FROM bank_transaction_matches m
                WHERE m.organization_id = ${auth.organizationId}
                  AND m.bank_transaction_id = lt.id
              )
            RETURNING bt.id
          )

          SELECT id FROM deleted
        `;

        await sql.transaction([
          lockAccount,
          deleteQuery
        ]);

        const remainingRows = await sql`
          SELECT id, status, bank_account_id
          FROM bank_transactions
          WHERE id = ${id}
            AND organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (remainingRows.length === 0) {
          return json({ success: true });
        }

        const remaining = remainingRows[0];

        if (
          remaining.bank_account_id !== existing.bank_account_id
        ) {
          return json({
            error: "The transaction's bank account changed while deletion was being processed. Reload and try again."
          }, 409);
        }

        const matchRows = await sql`
          SELECT EXISTS (
            SELECT 1
            FROM bank_transaction_matches
            WHERE organization_id = ${auth.organizationId}
              AND bank_transaction_id = ${id}
          ) AS is_matched
        `;

        if (
          matchRows[0].is_matched ||
          remaining.status === "reconciled"
        ) {
          return json(
            { error: "Matched or reconciled transactions cannot be deleted. Remove the match through the reconciliation workflow first." },
            409
          );
        }

        return json({
          error: "Transaction could not be deleted. Reload and try again."
        }, 409);
      }

      // ============================================================      // BANK STATEMENTS - CSV PREVIEW
      // ============================================================

      if (
        path === "/api/bank-statements/preview" &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("bank_statements.import");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const formData = await request.formData();
        const bankAccountId = String(
          formData.get("bank_account_id") || ""
        ).trim();
        const file = formData.get("file");

        if (
          !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            bankAccountId
          )
        ) {
          return json({ error: "A valid bank account is required" }, 400);
        }

        if (
          !file ||
          typeof file.arrayBuffer !== "function" ||
          typeof file.name !== "string"
        ) {
          return json({ error: "Please select a CSV file" }, 400);
        }

        if (!file.name.toLowerCase().endsWith(".csv")) {
          return json({ error: "Only CSV files are supported" }, 400);
        }

        if (file.size <= 0 || file.size > 10 * 1024 * 1024) {
          return json({
            error: "The CSV file must be between 1 byte and 10 MB"
          }, 400);
        }

        const accountRows = await sql`
          SELECT
            id,
            account_name,
            bank_name,
            currency,
            is_active
          FROM bank_accounts
          WHERE id = ${bankAccountId}
            AND organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (accountRows.length === 0) {
          return json({ error: "Bank account not found" }, 404);
        }

        const account = accountRows[0];

        if (!account.is_active) {
          return json({ error: "This bank account is inactive" }, 400);
        }

        let buffer;
        let csvText;

        try {
          buffer = await file.arrayBuffer();
          csvText = new TextDecoder("utf-8", {
            fatal: true
          }).decode(buffer);
        } catch {
          return json({
            error: "The file must contain valid UTF-8 CSV text"
          }, 400);
        }

        if (csvText.charCodeAt(0) === 0xFEFF) {
          csvText = csvText.slice(1);
        }

        if (csvText.includes("\0")) {
          return json({ error: "The CSV contains invalid characters" }, 400);
        }

        // Parse quoted CSV fields, escaped quotes and embedded newlines.
        const rows = [];
        let row = [];
        let field = "";
        let inQuotes = false;

        for (let i = 0; i < csvText.length; i++) {
          const char = csvText[i];

          if (inQuotes) {
            if (char === '"') {
              if (csvText[i + 1] === '"') {
                field += '"';
                i++;
              } else {
                inQuotes = false;
              }
            } else {
              field += char;
            }
          } else if (char === '"' && field.length === 0) {
            inQuotes = true;
          } else if (char === ",") {
            row.push(field);
            field = "";
          } else if (char === "\n" || char === "\r") {
            row.push(field);
            field = "";

            if (row.some(value => value.trim() !== "")) {
              rows.push(row);
            }

            row = [];

            if (char === "\r" && csvText[i + 1] === "\n") {
              i++;
            }
          } else {
            field += char;
          }

          if (field.length > 10000) {
            return json({
              error: "A CSV field exceeds the 10,000-character limit"
            }, 400);
          }

          if (row.length >= 100) {
            return json({
              error: "The CSV exceeds the 100-column limit"
            }, 400);
          }
        }

        if (inQuotes) {
          return json({
            error: "The CSV contains an unclosed quoted field"
          }, 400);
        }

        if (field.length > 0 || row.length > 0) {
          row.push(field);

          if (row.some(value => value.trim() !== "")) {
            rows.push(row);
          }
        }

        if (rows.length < 2) {
          return json({
            error: "The CSV must contain a header and at least one data row"
          }, 400);
        }

        const headers = rows[0].map(value => value.trim());

        if (
          headers.length === 0 ||
          headers.length > 100 ||
          headers.some(value => !value)
        ) {
          return json({
            error: "The CSV contains empty or invalid column headings"
          }, 400);
        }

        const normalizedHeaders = headers.map(value => value.toLowerCase());

        if (new Set(normalizedHeaders).size !== normalizedHeaders.length) {
          return json({
            error: "The CSV contains duplicate column headings"
          }, 400);
        }

        const dataRows = rows.slice(1);

        if (dataRows.length > 10000) {
          return json({
            error: "The CSV cannot contain more than 10,000 data rows"
          }, 400);
        }

        const inconsistentRows = [];

        for (let i = 0; i < dataRows.length; i++) {
          if (dataRows[i].length !== headers.length) {
            inconsistentRows.push({
              row_number: i + 2,
              expected_columns: headers.length,
              actual_columns: dataRows[i].length
            });

            if (inconsistentRows.length >= 20) break;
          }
        }

        const digest = await crypto.subtle.digest("SHA-256", buffer);
        const fileHash = Array.from(new Uint8Array(digest))
          .map(byte => byte.toString(16).padStart(2, "0"))
          .join("");

        const duplicateRows = await sql`
          SELECT
            id,
            original_file_name,
            imported_at,
            status
          FROM bank_statements
          WHERE organization_id = ${auth.organizationId}
            AND bank_account_id = ${bankAccountId}
            AND file_sha256 = ${fileHash}
          LIMIT 1
        `;

        const duplicate = duplicateRows.length > 0;

        return json({
          success: true,
          duplicate,
          existing_statement: duplicate ? duplicateRows[0] : null,
          file: {
            name: file.name,
            size: file.size,
            sha256: fileHash
          },
          account: {
            id: account.id,
            account_name: account.account_name,
            bank_name: account.bank_name,
            currency: account.currency
          },
          headers,
          row_count: dataRows.length,
          sample_rows: dataRows.slice(0, 10),
          inconsistent_rows: inconsistentRows,
          can_import: !duplicate && inconsistentRows.length === 0
        });
      }

// ============================================================
// BANK STATEMENTS - IMPORT CSV
// ============================================================

      if (
        path === "/api/bank-statements/import" &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("bank_statements.import");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const formData = await request.formData();

        const bankAccountId = String(
          formData.get("bank_account_id") || ""
        ).trim();

        const file = formData.get("file");

        if (
          !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            bankAccountId
          )
        ) {
          return json({ error: "A valid bank account is required" }, 400);
        }

        if (
          !file ||
          typeof file.arrayBuffer !== "function" ||
          typeof file.name !== "string" ||
          !file.name.toLowerCase().endsWith(".csv")
        ) {
          return json({ error: "Please select a valid CSV file" }, 400);
        }

        if (file.size <= 0 || file.size > 10 * 1024 * 1024) {
          return json({
            error: "The CSV file must be between 1 byte and 10 MB"
          }, 400);
        }

        const accountRows = await sql`
          SELECT id, account_name, currency, is_active
          FROM bank_accounts
          WHERE id = ${bankAccountId}
            AND organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (accountRows.length === 0) {
          return json({ error: "Bank account not found" }, 404);
        }

        const account = accountRows[0];

        if (!account.is_active) {
          return json({ error: "This bank account is inactive" }, 400);
        }

        const statementStartDate = String(
          formData.get("statement_start_date") || ""
        ).trim();

        const statementEndDate = String(
          formData.get("statement_end_date") || ""
        ).trim();

        const openingBalanceText = String(
          formData.get("opening_balance") || ""
        ).trim();

        const closingBalanceText = String(
          formData.get("closing_balance") || ""
        ).trim();

        const isRealDate = value => {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

          const date = new Date(`${value}T00:00:00.000Z`);

          return (
            !Number.isNaN(date.getTime()) &&
            date.toISOString().slice(0, 10) === value
          );
        };

        if (
          !isRealDate(statementStartDate) ||
          !isRealDate(statementEndDate) ||
          statementEndDate < statementStartDate
        ) {
          return json({
            error: "Valid statement start and end dates are required"
          }, 400);
        }

        const parseMoney = value => {
          const text = String(value ?? "").trim();

          if (!text) return null;

          if (!/^-?\d+(?:\.\d{1,2})?$/.test(text)) {
            return null;
          }

          const number = Number(text);

          if (!Number.isFinite(number)) return null;

          return {
            text,
            number
          };
        };

        const openingBalance = parseMoney(openingBalanceText);
        const closingBalance = parseMoney(closingBalanceText);

        if (!openingBalance || !closingBalance) {
          return json({
            error: "Opening and closing balances must be valid numbers with no more than two decimal places"
          }, 400);
        }

        let columnMapping;
        let importOptions = {};

        try {
          columnMapping = JSON.parse(
            String(formData.get("column_mapping") || "")
          );

          const optionsText = String(
            formData.get("import_options") || ""
          ).trim();

          if (optionsText) {
            importOptions = JSON.parse(optionsText);
          }
        } catch {
          return json({
            error: "Column mapping or import options contain invalid JSON"
          }, 400);
        }

        if (
          !columnMapping ||
          typeof columnMapping !== "object" ||
          Array.isArray(columnMapping) ||
          !importOptions ||
          typeof importOptions !== "object" ||
          Array.isArray(importOptions)
        ) {
          return json({
            error: "A valid column mapping and import options are required"
          }, 400);
        }

        let buffer;
        let csvText;

        try {
          buffer = await file.arrayBuffer();

          csvText = new TextDecoder("utf-8", {
            fatal: true
          }).decode(buffer);
        } catch {
          return json({
            error: "The file must contain valid UTF-8 CSV text"
          }, 400);
        }

        if (csvText.charCodeAt(0) === 0xFEFF) {
          csvText = csvText.slice(1);
        }

        if (csvText.includes("\0")) {
          return json({
            error: "The CSV contains invalid characters"
          }, 400);
        }

        // Parse quoted CSV fields, escaped quotes and embedded newlines.
        const rows = [];
        let row = [];
        let field = "";
        let inQuotes = false;

        for (let i = 0; i < csvText.length; i++) {
          const char = csvText[i];

          if (inQuotes) {
            if (char === '"') {
              if (csvText[i + 1] === '"') {
                field += '"';
                i++;
              } else {
                inQuotes = false;
              }
            } else {
              field += char;
            }
          } else if (char === '"' && field.length === 0) {
            inQuotes = true;
          } else if (char === ",") {
            row.push(field);
            field = "";
          } else if (char === "\n" || char === "\r") {
            row.push(field);
            field = "";

            if (row.some(value => value.trim() !== "")) {
              rows.push(row);
            }

            row = [];

            if (char === "\r" && csvText[i + 1] === "\n") {
              i++;
            }
          } else {
            field += char;
          }

          if (field.length > 10000) {
            return json({
              error: "A CSV field exceeds the 10,000-character limit"
            }, 400);
          }

          if (row.length >= 100) {
            return json({
              error: "The CSV exceeds the 100-column limit"
            }, 400);
          }
        }

        if (inQuotes) {
          return json({
            error: "The CSV contains an unclosed quoted field"
          }, 400);
        }

        if (field.length > 0 || row.length > 0) {
          row.push(field);

          if (row.some(value => value.trim() !== "")) {
            rows.push(row);
          }
        }

        if (rows.length < 2) {
          return json({
            error: "The CSV must contain a header and at least one data row"
          }, 400);
        }

        const headers = rows[0].map(value => value.trim());
        const normalizedHeaders = headers.map(
          value => value.toLowerCase()
        );

        if (
          headers.length === 0 ||
          headers.length > 100 ||
          headers.some(value => !value) ||
          new Set(normalizedHeaders).size !== normalizedHeaders.length
        ) {
          return json({
            error: "The CSV contains empty, invalid or duplicate column headings"
          }, 400);
        }

        const dataRows = rows.slice(1);

        if (dataRows.length > 10000) {
          return json({
            error: "The CSV cannot contain more than 10,000 data rows"
          }, 400);
        }

        for (let i = 0; i < dataRows.length; i++) {
          if (dataRows[i].length !== headers.length) {
            return json({
              error: `CSV row ${i + 2} has ${dataRows[i].length} columns; expected ${headers.length}`
            }, 400);
          }
        }

        const resolveColumn = key => {
          const value = columnMapping[key];

          if (
            typeof value !== "string" ||
            !value.trim()
          ) {
            return -1;
          }

          return headers.findIndex(
            header => header.toLowerCase() === value.trim().toLowerCase()
          );
        };

        const columns = {
          date: resolveColumn("date"),
          description: resolveColumn("description"),
          reference: resolveColumn("reference"),
          debit: resolveColumn("debit"),
          credit: resolveColumn("credit"),
          running_balance: resolveColumn("running_balance")
        };

        if (columns.date < 0 || columns.description < 0) {
          return json({
            error: "Map both the transaction date and description columns"
          }, 400);
        }

        if (columns.debit < 0 && columns.credit < 0) {
          return json({
            error: "Map at least one debit or credit amount column"
          }, 400);
        }

        const mappedIndexes = Object.entries(columns)
          .filter(([, index]) => index >= 0)
          .map(([, index]) => index);

        if (new Set(mappedIndexes).size !== mappedIndexes.length) {
          return json({
            error: "A CSV column cannot be assigned to more than one field"
          }, 400);
        }

        const dateFormat = String(
          importOptions.date_format || "YYYY-MM-DD"
        ).toUpperCase();

        const parseStatementDate = value => {
          const text = String(value ?? "").trim();

          if (dateFormat === "YYYY-MM-DD") {
            return isRealDate(text) ? text : null;
          }

          let match;

          if (dateFormat === "DD/MM/YYYY") {
            match = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

            if (!match) return null;

            const result = `${match[3]}-${match[2]}-${match[1]}`;

            return isRealDate(result) ? result : null;
          }

          if (dateFormat === "MM/DD/YYYY") {
            match = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

            if (!match) return null;

            const result = `${match[3]}-${match[1]}-${match[2]}`;

            return isRealDate(result) ? result : null;
          }

          return null;
        };

        if (
          !["YYYY-MM-DD", "DD/MM/YYYY", "MM/DD/YYYY"].includes(dateFormat)
        ) {
          return json({
            error: "Unsupported date format. Use YYYY-MM-DD, DD/MM/YYYY or MM/DD/YYYY"
          }, 400);
        }

        const statementLines = [];

        for (let i = 0; i < dataRows.length; i++) {
          const values = dataRows[i];

          const transactionDate = parseStatementDate(
            values[columns.date]
          );

          const description = String(
            values[columns.description] || ""
          ).trim();

          const reference = columns.reference >= 0
            ? String(values[columns.reference] || "").trim()
            : null;

          if (!transactionDate) {
            return json({
              error: `Invalid transaction date on CSV row ${i + 2}`
            }, 400);
          }

          if (
            transactionDate < statementStartDate ||
            transactionDate > statementEndDate
          ) {
            return json({
              error: `Transaction date on CSV row ${i + 2} falls outside the statement period`
            }, 400);
          }

          if (!description) {
            return json({
              error: `Description is required on CSV row ${i + 2}`
            }, 400);
          }

          if (description.length > 10000) {
            return json({
              error: `Description is too long on CSV row ${i + 2}`
            }, 400);
          }

          const debitText = columns.debit >= 0
            ? String(values[columns.debit] ?? "").trim()
            : "";

          const creditText = columns.credit >= 0
            ? String(values[columns.credit] ?? "").trim()
            : "";

          const debit = debitText
            ? parseMoney(debitText)
            : { text: "0", number: 0 };

          const credit = creditText
            ? parseMoney(creditText)
            : { text: "0", number: 0 };

          if (!debit || !credit) {
            return json({
              error: `Invalid debit or credit amount on CSV row ${i + 2}`
            }, 400);
          }

          if (
            debit.number < 0 ||
            credit.number < 0 ||
            (debit.number > 0 && credit.number > 0)
          ) {
            return json({
              error: `CSV row ${i + 2} must contain either a positive debit or a positive credit, not both`
            }, 400);
          }

          if (debit.number === 0 && credit.number === 0) {
            return json({
              error: `CSV row ${i + 2} must contain a positive debit or credit amount`
            }, 400);
          }

          const isDebit = debit.number > 0;
          const amount = isDebit ? debit.text : credit.text;

          let runningBalance = null;

          if (columns.running_balance >= 0) {
            const balanceText = String(
              values[columns.running_balance] ?? ""
            ).trim();

            if (balanceText) {
              const parsedBalance = parseMoney(balanceText);

              if (!parsedBalance) {
                return json({
                  error: `Invalid running balance on CSV row ${i + 2}`
                }, 400);
              }

              runningBalance = parsedBalance.text;
            }
          }

          const rawData = {};

          headers.forEach((header, index) => {
            rawData[header] = values[index];
          });

          statementLines.push({
            line_number: i + 1,
            transaction_date: transactionDate,
            description,
            reference: reference || null,
            amount,
            direction: isDebit ? "debit" : "credit",
            running_balance: runningBalance,
            raw_data: rawData
          });
        }

        const digest = await crypto.subtle.digest("SHA-256", buffer);

        const fileHash = Array.from(new Uint8Array(digest))
          .map(byte => byte.toString(16).padStart(2, "0"))
          .join("");

        const duplicateRows = await sql`
          SELECT id, original_file_name, imported_at, status
          FROM bank_statements
          WHERE organization_id = ${auth.organizationId}
            AND bank_account_id = ${bankAccountId}
            AND file_sha256 = ${fileHash}
          LIMIT 1
        `;

        if (duplicateRows.length > 0) {
          return json({
            error: "This CSV file has already been imported for this bank account",
            duplicate: true,
            existing_statement: duplicateRows[0]
          }, 409);
        }

        if (!env.ORGANIZATION_ASSETS) {
          return json({
            error: "Private statement storage is not configured"
          }, 500);
        }

        const statementId = crypto.randomUUID();

        const objectKey =
          `bank-statements/${auth.organizationId}/${statementId}/original.csv`;

        const safeFileName = file.name
          .replace(/[\\\/]/g, "_")
          .slice(0, 255);

        const mappingJson = JSON.stringify(columnMapping);
        const optionsJson = JSON.stringify(importOptions);


        let uploaded = false;

        try {
          await env.ORGANIZATION_ASSETS.put(
            objectKey,
            buffer,
            {
              httpMetadata: {
                contentType: "text/csv"
              }
            }
          );

          uploaded = true;

          const lockAccount = sql`
            SELECT id
            FROM bank_accounts
            WHERE id = ${bankAccountId}
              AND organization_id = ${auth.organizationId}
            FOR UPDATE
          `;

          const insertStatement = sql`
            INSERT INTO bank_statements (
              id,
              organization_id,
              bank_account_id,
              statement_start_date,
              statement_end_date,
              opening_balance,
              closing_balance,
              currency,
              original_file_key,
              original_file_name,
              file_sha256,
              column_mapping,
              import_options,
              status
            )
            SELECT
              ${statementId},
              ${auth.organizationId},
              ba.id,
              ${statementStartDate},
              ${statementEndDate},
              ${openingBalance.text},
              ${closingBalance.text},
              ba.currency,
              ${objectKey},
              ${safeFileName},
              ${fileHash},
              ${mappingJson}::jsonb,
              ${optionsJson}::jsonb,
              'imported'
            FROM bank_accounts ba
            WHERE ba.id = ${bankAccountId}
              AND ba.organization_id = ${auth.organizationId}
              AND ba.is_active = TRUE
              AND ba.currency = ${account.currency}
            RETURNING id
          `;

          const transactionQueries = [
            lockAccount,
            insertStatement
          ];

          const batchSize = 250;

          for (
            let offset = 0;
            offset < statementLines.length;
            offset += batchSize
          ) {
            const batchJson = JSON.stringify(
              statementLines.slice(offset, offset + batchSize)
            );

            transactionQueries.push(sql`
              INSERT INTO bank_statement_lines (
                organization_id,
                bank_account_id,
                statement_id,
                line_number,
                transaction_date,
                description,
                reference,
                amount,
                direction,
                running_balance,
                raw_data
              )
              SELECT
                ${auth.organizationId},
                ${bankAccountId},
                ${statementId},
                item.line_number,
                item.transaction_date,
                item.description,
                item.reference,
                item.amount,
                item.direction,
                item.running_balance,
                item.raw_data
              FROM jsonb_to_recordset(${batchJson}::jsonb) AS item(
                line_number INTEGER,
                transaction_date DATE,
                description TEXT,
                reference TEXT,
                amount NUMERIC(20,4),
                direction TEXT,
                running_balance NUMERIC(20,4),
                raw_data JSONB
              )
              WHERE EXISTS (
                SELECT 1
                FROM bank_statements bs
                WHERE bs.id = ${statementId}
                  AND bs.organization_id = ${auth.organizationId}
              )
            `);
          }

          const transactionResults = await sql.transaction(transactionQueries);
          const insertedStatement = transactionResults[1] || [];

          if (insertedStatement.length === 0) {
            await env.ORGANIZATION_ASSETS.delete(objectKey);
            uploaded = false;

            return json({
              error: "The bank account is no longer active or its currency changed. Refresh the account and try again."
            }, 409);
          }
        } catch (error) {
          if (uploaded) {
            try {
              await env.ORGANIZATION_ASSETS.delete(objectKey);
            } catch (cleanupError) {
              console.error(
                "Failed to remove uncommitted bank statement file:",
                cleanupError
              );
            }
          }

          if (error?.code === "23505") {
            return json({
              error: "This statement file has already been imported"
            }, 409);
          }

          throw error;
        }

        return json({
          success: true,
          statement: {
            id: statementId,
            bank_account_id: bankAccountId,
            account_name: account.account_name,
            statement_start_date: statementStartDate,
            statement_end_date: statementEndDate,
            opening_balance: openingBalance.text,
            closing_balance: closingBalance.text,
            currency: account.currency,
            original_file_name: safeFileName,
            file_sha256: fileHash,
            line_count: statementLines.length,
            status: "imported"
          }
        }, 201);
      }
      // ============================================================
      // BANK STATEMENTS - LIST, DETAIL AND DOWNLOAD
      // ============================================================

      // LIST BANK STATEMENTS
      if (
        path === "/api/bank-statements" &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("bank_statements.view");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const accountId = url.searchParams.get("bank_account_id");
        const pageText = url.searchParams.get("page") || "1";
        const limitText = url.searchParams.get("limit") || "50";

        const uuidRegex =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (accountId && !uuidRegex.test(accountId)) {
          return json({ error: "Invalid bank account ID" }, 400);
        }

        if (
          !/^[1-9]\d*$/.test(pageText) ||
          !/^[1-9]\d*$/.test(limitText)
        ) {
          return json({ error: "Invalid pagination parameters" }, 400);
        }

        const page = Number(pageText);
        const limit = Math.min(Number(limitText), 100);

        if (
          !Number.isSafeInteger(page) ||
          !Number.isSafeInteger(limit) ||
          page > 1000000
        ) {
          return json({ error: "Invalid pagination parameters" }, 400);
        }

        const offset = (page - 1) * limit;

        const rows = accountId
          ? await sql`
              SELECT
                s.id,
                s.bank_account_id,
                a.account_name,
                a.bank_name,
                s.statement_start_date,
                s.statement_end_date,
                s.opening_balance,
                s.closing_balance,
                s.currency,
                s.original_file_name,
                s.file_sha256,
                s.status,
                s.imported_at,
                s.created_at,
                (
                  SELECT COUNT(*)::INTEGER
                  FROM bank_statement_lines l
                  WHERE l.organization_id = s.organization_id
                    AND l.bank_account_id = s.bank_account_id
                    AND l.statement_id = s.id
                ) AS line_count
              FROM bank_statements s
              INNER JOIN bank_accounts a
                ON a.id = s.bank_account_id
               AND a.organization_id = s.organization_id
              WHERE s.organization_id = ${auth.organizationId}
                AND s.bank_account_id = ${accountId}
              ORDER BY s.statement_start_date DESC, s.created_at DESC
              LIMIT ${limit}
              OFFSET ${offset}
            `
          : await sql`
              SELECT
                s.id,
                s.bank_account_id,
                a.account_name,
                a.bank_name,
                s.statement_start_date,
                s.statement_end_date,
                s.opening_balance,
                s.closing_balance,
                s.currency,
                s.original_file_name,
                s.file_sha256,
                s.status,
                s.imported_at,
                s.created_at,
                (
                  SELECT COUNT(*)::INTEGER
                  FROM bank_statement_lines l
                  WHERE l.organization_id = s.organization_id
                    AND l.bank_account_id = s.bank_account_id
                    AND l.statement_id = s.id
                ) AS line_count
              FROM bank_statements s
              INNER JOIN bank_accounts a
                ON a.id = s.bank_account_id
               AND a.organization_id = s.organization_id
              WHERE s.organization_id = ${auth.organizationId}
              ORDER BY s.statement_start_date DESC, s.created_at DESC
              LIMIT ${limit}
              OFFSET ${offset}
            `;

        return json({
          success: true,
          statements: rows,
          pagination: {
            page,
            limit,
            returned: rows.length,
            has_more: rows.length === limit
          }
        });
      }

      // DOWNLOAD ORIGINAL BANK STATEMENT CSV
      const statementDownloadMatch = path.match(
        /^\/api\/bank-statements\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/download$/i
      );

      if (
        statementDownloadMatch &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("bank_statements.view");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const statementId = statementDownloadMatch[1];

        const rows = await sql`
          SELECT
            id,
            original_file_key,
            original_file_name
          FROM bank_statements
          WHERE id = ${statementId}
            AND organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (rows.length === 0) {
          return json({ error: "Bank statement not found" }, 404);
        }

        const statement = rows[0];
        const objectKey = statement.original_file_key;

        if (
          !objectKey ||
          !objectKey.startsWith(
            `bank-statements/${auth.organizationId}/${statementId}/`
          )
        ) {
          return json({
            error: "Original statement file is unavailable"
          }, 404);
        }

        const fileObject = await env.ORGANIZATION_ASSETS.get(objectKey);

        if (!fileObject) {
          return json({
            error: "Original statement file not found"
          }, 404);
        }

        const headers = new Headers(corsHeaders);

        fileObject.writeHttpMetadata(headers);

        const safeFileName = String(
          statement.original_file_name || "bank-statement.csv"
        )
          .replace(/[\r\n"\\]/g, "_")
          .replace(/[^\x20-\x7E]/g, "_")
          .slice(0, 180);

        headers.set("Content-Type", "text/csv; charset=utf-8");
        headers.set(
          "Content-Disposition",
          `attachment; filename="${safeFileName}"`
        );
        headers.set("Cache-Control", "private, no-store");
        headers.set("X-Content-Type-Options", "nosniff");

        return new Response(fileObject.body, {
          status: 200,
          headers
        });
      }

      // GET BANK STATEMENT DETAILS AND LINES
      const statementDetailMatch = path.match(
        /^\/api\/bank-statements\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i
      );

      if (
        statementDetailMatch &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("bank_statements.view");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const statementId = statementDetailMatch[1];

        const pageText = url.searchParams.get("page") || "1";
        const limitText = url.searchParams.get("limit") || "100";

        if (
          !/^[1-9]\d*$/.test(pageText) ||
          !/^[1-9]\d*$/.test(limitText)
        ) {
          return json({ error: "Invalid pagination parameters" }, 400);
        }

        const page = Number(pageText);
        const limit = Math.min(Number(limitText), 500);

        if (
          !Number.isSafeInteger(page) ||
          !Number.isSafeInteger(limit) ||
          page > 1000000
        ) {
          return json({ error: "Invalid pagination parameters" }, 400);
        }

        const offset = (page - 1) * limit;

        const statementRows = await sql`
          SELECT
            s.id,
            s.bank_account_id,
            a.account_name,
            a.bank_name,
            s.statement_start_date,
            s.statement_end_date,
            s.opening_balance,
            s.closing_balance,
            s.currency,
            s.original_file_name,
            s.status,
            s.imported_at,
            s.created_at,
            s.column_mapping,
            s.import_options
          FROM bank_statements s
          INNER JOIN bank_accounts a
            ON a.id = s.bank_account_id
           AND a.organization_id = s.organization_id
          WHERE s.id = ${statementId}
            AND s.organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (statementRows.length === 0) {
          return json({ error: "Bank statement not found" }, 404);
        }

        const statement = statementRows[0];

        const countRows = await sql`
          SELECT COUNT(*)::INTEGER AS total
          FROM bank_statement_lines
          WHERE organization_id = ${auth.organizationId}
            AND bank_account_id = ${statement.bank_account_id}
            AND statement_id = ${statementId}
        `;

        const lines = await sql`
          SELECT
            id,
            line_number,
            transaction_date,
            description,
            reference,
            amount,
            direction,
            running_balance,
            match_status,
            created_at
          FROM bank_statement_lines
          WHERE organization_id = ${auth.organizationId}
            AND bank_account_id = ${statement.bank_account_id}
            AND statement_id = ${statementId}
          ORDER BY line_number ASC
          LIMIT ${limit}
          OFFSET ${offset}
        `;

        const total = Number(countRows[0]?.total || 0);

        return json({
          success: true,
          statement: {
            ...statement,
            line_count: total
          },
          lines,
          pagination: {
            page,
            limit,
            total,
            total_pages: Math.ceil(total / limit),
            has_more: offset + lines.length < total
          }
        });
      }
      // ============================================================
      // BANK STATEMENT RECONCILIATION DRAFT
      // ============================================================

      const reconciliationDraftMatch = path.match(
        /^\/api\/bank-statements\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/reconciliation$/i
      );

      if (
        reconciliationDraftMatch &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("bank_reconciliations.create");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const statementId = reconciliationDraftMatch[1];

        // Lock the account first, matching the allocation and ignore
        // endpoints. This serializes draft creation with line changes.
        const lockAccount = sql`
          SELECT ba.id
          FROM bank_accounts ba
          INNER JOIN bank_statements s
            ON s.bank_account_id = ba.id
           AND s.organization_id = ba.organization_id
          WHERE s.id = ${statementId}
            AND s.organization_id = ${auth.organizationId}
          FOR UPDATE OF ba
        `;

        const createDraft = sql`
          WITH locked_statement AS MATERIALIZED (
            SELECT
              s.id,
              s.organization_id,
              s.bank_account_id,
              s.statement_start_date,
              s.statement_end_date,
              s.opening_balance,
              s.closing_balance,
              s.status
            FROM bank_statements s
            WHERE s.id = ${statementId}
              AND s.organization_id = ${auth.organizationId}
            FOR UPDATE
          ),

          existing AS MATERIALIZED (
            SELECT r.*
            FROM bank_reconciliations r
            INNER JOIN locked_statement s
              ON s.id = r.statement_id
             AND s.organization_id = r.organization_id
             AND s.bank_account_id = r.bank_account_id
          ),

          inserted AS (
            INSERT INTO bank_reconciliations (
              organization_id,
              bank_account_id,
              statement_id,
              statement_start_date,
              statement_end_date,
              opening_balance,
              closing_balance,
              status
            )
            SELECT
              s.organization_id,
              s.bank_account_id,
              s.id,
              s.statement_start_date,
              s.statement_end_date,
              s.opening_balance,
              s.closing_balance,
              'draft'
            FROM locked_statement s
            WHERE s.status <> 'reconciled'
              AND NOT EXISTS (
                SELECT 1 FROM existing
              )
              AND NOT EXISTS (
                SELECT 1
                FROM bank_statement_lines l
                WHERE l.organization_id = s.organization_id
                  AND l.bank_account_id = s.bank_account_id
                  AND l.statement_id = s.id
                  AND l.match_status IN (
                    'unmatched',
                    'partially_matched'
                  )
              )
              AND NOT EXISTS (
                SELECT 1
                FROM bank_transactions bt
                WHERE bt.organization_id = s.organization_id
                  AND bt.bank_account_id = s.bank_account_id
                  AND bt.currency = (
                    SELECT bs.currency
                    FROM bank_statements bs
                    WHERE bs.id = s.id
                      AND bs.organization_id = s.organization_id
                  )
                  AND bt.transaction_date >= s.statement_start_date
                  AND bt.transaction_date <= s.statement_end_date
                  AND bt.type = 'transfer'
              )
            ON CONFLICT (statement_id) DO NOTHING
            RETURNING *
          ),

          updated_statement AS (
            UPDATE bank_statements s
            SET
              status = 'reviewing',
              updated_at = NOW()
            FROM inserted r
            WHERE s.id = r.statement_id
              AND s.organization_id = r.organization_id
              AND s.bank_account_id = r.bank_account_id
            RETURNING s.id
          )

          SELECT
            'existing' AS result_source,
            e.*
          FROM existing e

          UNION ALL

          SELECT
            'created' AS result_source,
            i.*
          FROM inserted i
        `;

        const transactionResults = await sql.transaction([
          lockAccount,
          createDraft
        ]);

        const draftRows = transactionResults[1] || [];

        if (draftRows.length > 0) {
          const draft = draftRows[0];

          return json({
            success: true,
            created: draft.result_source === "created",
            reconciliation: draft
          }, draft.result_source === "created" ? 201 : 200);
        }

        // No draft was returned. Determine why creation was rejected.
        const stateRows = await sql`
          SELECT
            s.id,
            s.status,
            EXISTS (
              SELECT 1
              FROM bank_statement_lines l
              WHERE l.organization_id = s.organization_id
                AND l.bank_account_id = s.bank_account_id
                AND l.statement_id = s.id
                AND l.match_status IN (
                  'unmatched',
                  'partially_matched'
                )
            ) AS has_unresolved_lines,
            EXISTS (
              SELECT 1
              FROM bank_transactions bt
              WHERE bt.organization_id = s.organization_id
                AND bt.bank_account_id = s.bank_account_id
                AND bt.currency = s.currency
                AND bt.transaction_date >= s.statement_start_date
                AND bt.transaction_date <= s.statement_end_date
                AND bt.type = 'transfer'
            ) AS has_unsupported_transfers,
            EXISTS (
              SELECT 1
              FROM bank_reconciliations r
              WHERE r.organization_id = s.organization_id
                AND r.bank_account_id = s.bank_account_id
                AND r.statement_id = s.id
            ) AS has_reconciliation
          FROM bank_statements s
          WHERE s.id = ${statementId}
            AND s.organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (stateRows.length === 0) {
          return json({ error: "Bank statement not found" }, 404);
        }

        const state = stateRows[0];

        if (state.has_reconciliation) {
          return json({
            error: "A reconciliation already exists for this statement. Refresh and try again."
          }, 409);
        }

        if (state.status === "reconciled") {
          return json({
            error: "This statement has already been reconciled."
          }, 409);
        }

        if (state.has_unresolved_lines) {
          return json({
            error: "Resolve or explicitly ignore all unmatched and partially matched statement lines before creating a reconciliation."
          }, 409);
        }

        if (state.has_unsupported_transfers) {
          return json({
            error: "This statement contains transfers. Transfer reconciliation is not yet supported."
          }, 409);
        }

        return json({
          error: "The reconciliation draft could not be created. Refresh the statement and try again."
        }, 409);
      }
      // ============================================================
      // ============================================================
      // ============================================================
      // COMPLETE BANK RECONCILIATION
      // ============================================================

      // ============================================================
      // BANK RECONCILIATION HISTORY
      // ============================================================

      if (
        path === "/api/bank-reconciliations" &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("bank_reconciliations.view");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const url = new URL(request.url);

        const requestedPage = Number.parseInt(
          url.searchParams.get("page") || "1",
          10
        );

        const requestedLimit = Number.parseInt(
          url.searchParams.get("limit") || "50",
          10
        );

        const page = Number.isFinite(requestedPage)
          ? Math.max(1, requestedPage)
          : 1;

        const limit = Number.isFinite(requestedLimit)
          ? Math.min(100, Math.max(1, requestedLimit))
          : 50;

        const offset = (page - 1) * limit;

        const bankAccountId =
          url.searchParams.get("bank_account_id") || null;

        if (
          bankAccountId &&
          !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bankAccountId)
        ) {
          return json({ error: "Invalid bank account ID" }, 400);
        }

        const countRows = await sql`
          SELECT COUNT(*)::int AS total
          FROM bank_reconciliations r
          WHERE r.organization_id = ${auth.organizationId}
            AND r.status = 'completed'
            AND (
              ${bankAccountId}::uuid IS NULL
              OR r.bank_account_id = ${bankAccountId}::uuid
            )
        `;

        const total = Number(countRows[0]?.total || 0);

        const rows = await sql`
          SELECT
            r.id,
            r.organization_id,
            r.bank_account_id,
            r.statement_id,

            ba.account_name,
            ba.bank_name,

            s.original_file_name,
            s.currency,
            s.status AS statement_status,

            r.statement_start_date,
            r.statement_end_date,

            r.opening_balance,
            r.closing_balance,
            r.book_closing_balance,
            r.difference_amount,

            r.difference_acknowledged,
            r.difference_reason,
            r.difference_acknowledged_by,
            r.difference_acknowledged_at,

            r.outstanding_transactions_count,
            r.outstanding_acknowledged,
            r.outstanding_reason,
            r.outstanding_acknowledged_by,
            r.outstanding_acknowledged_at,

            r.status,
            r.started_at,
            r.completed_at,
            r.completed_by,
            r.notes,
            r.created_at,
            r.updated_at

          FROM bank_reconciliations r

          INNER JOIN bank_accounts ba
            ON ba.id = r.bank_account_id
           AND ba.organization_id = r.organization_id

          INNER JOIN bank_statements s
            ON s.id = r.statement_id
           AND s.organization_id = r.organization_id
           AND s.bank_account_id = r.bank_account_id

          WHERE r.organization_id = ${auth.organizationId}
            AND r.status = 'completed'
            AND (
              ${bankAccountId}::uuid IS NULL
              OR r.bank_account_id = ${bankAccountId}::uuid
            )

          ORDER BY r.completed_at DESC, r.id DESC
          LIMIT ${limit}
          OFFSET ${offset}
        `;

        return json({
          success: true,
          reconciliations: rows,
          pagination: {
            page,
            limit,
            total,
            total_pages: Math.ceil(total / limit),
            returned: rows.length,
            has_more: offset + rows.length < total
          }
        });
      }
      const reconciliationCompleteMatch = path.match(
        /^\/api\/bank-reconciliations\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/complete$/i
      );

      if (
        reconciliationCompleteMatch &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("bank_reconciliations.complete");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const reconciliationId = reconciliationCompleteMatch[1];

        const body = await request.json().catch(() => null);

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ error: "Invalid request body" }, 400);
        }

        const outstandingAcknowledged =
          body.outstanding_acknowledged === undefined
            ? false
            : body.outstanding_acknowledged;

        const differenceAcknowledged =
          body.difference_acknowledged === undefined
            ? false
            : body.difference_acknowledged;

        if (
          typeof outstandingAcknowledged !== "boolean" ||
          typeof differenceAcknowledged !== "boolean"
        ) {
          return json({
            error: "Acknowledgement fields must be true or false"
          }, 400);
        }

        if (
          body.outstanding_reason !== undefined &&
          body.outstanding_reason !== null &&
          typeof body.outstanding_reason !== "string"
        ) {
          return json({
            error: "Outstanding transaction reason must be text"
          }, 400);
        }

        if (
          body.difference_reason !== undefined &&
          body.difference_reason !== null &&
          typeof body.difference_reason !== "string"
        ) {
          return json({
            error: "Balance difference reason must be text"
          }, 400);
        }

        const outstandingReason =
          typeof body.outstanding_reason === "string"
            ? body.outstanding_reason.trim()
            : "";

        const differenceReason =
          typeof body.difference_reason === "string"
            ? body.difference_reason.trim()
            : "";

        if (
          outstandingReason.length > 1000 ||
          differenceReason.length > 1000
        ) {
          return json({
            error: "Acknowledgement reasons must not exceed 1000 characters"
          }, 400);
        }

        if (outstandingAcknowledged && !outstandingReason) {
          return json({
            error: "A reason is required when acknowledging outstanding transactions"
          }, 400);
        }

        if (differenceAcknowledged && !differenceReason) {
          return json({
            error: "A reason is required when acknowledging a balance difference"
          }, 400);
        }

        // Lock the account first. All matching and transaction mutation
        // endpoints must use this same account-first locking order.
        const lockAccount = sql`
          SELECT ba.id
          FROM bank_accounts ba
          INNER JOIN bank_reconciliations r
            ON r.bank_account_id = ba.id
           AND r.organization_id = ba.organization_id
          INNER JOIN bank_statements s
            ON s.id = r.statement_id
           AND s.bank_account_id = ba.id
           AND s.organization_id = ba.organization_id
          WHERE r.id = ${reconciliationId}
            AND r.organization_id = ${auth.organizationId}
          FOR UPDATE OF ba
        `;

        const completeQuery = sql`
          WITH locked_reconciliation AS MATERIALIZED (
            SELECT
              r.id,
              r.organization_id,
              r.bank_account_id,
              r.statement_id,
              r.statement_start_date,
              r.statement_end_date,
              r.opening_balance,
              r.closing_balance,
              r.status,
              s.currency,
              s.status AS statement_status
            FROM bank_reconciliations r
            INNER JOIN bank_statements s
              ON s.id = r.statement_id
             AND s.organization_id = r.organization_id
             AND s.bank_account_id = r.bank_account_id
            WHERE r.id = ${reconciliationId}
              AND r.organization_id = ${auth.organizationId}
            FOR UPDATE OF r, s
          ),

          line_summary AS (
            SELECT
              COUNT(*) FILTER (
                WHERE l.match_status IN (
                  'unmatched',
                  'partially_matched'
                )
              )::INTEGER AS unresolved_count
            FROM bank_statement_lines l
            INNER JOIN locked_reconciliation r
              ON r.statement_id = l.statement_id
             AND r.organization_id = l.organization_id
             AND r.bank_account_id = l.bank_account_id
          ),

          book_activity AS (
            SELECT
              bt.id,
              bt.amount,
              bt.type,
              (
                SELECT COALESCE(SUM(m.allocation_amount), 0)
                FROM bank_transaction_matches m
                WHERE m.organization_id = bt.organization_id
                  AND m.bank_account_id = bt.bank_account_id
                  AND m.bank_transaction_id = bt.id
              ) AS allocated_amount
            FROM bank_transactions bt
            INNER JOIN locked_reconciliation r
              ON r.organization_id = bt.organization_id
             AND r.bank_account_id = bt.bank_account_id
             AND r.currency = bt.currency
            WHERE bt.transaction_date >= r.statement_start_date
              AND bt.transaction_date <= r.statement_end_date
              AND bt.type IN ('income', 'expense')
          ),

          book_summary AS (
            SELECT
              COALESCE(
                SUM(amount) FILTER (WHERE type = 'income'),
                0
              ) AS total_income,

              COALESCE(
                SUM(amount) FILTER (WHERE type = 'expense'),
                0
              ) AS total_expenses,

              COUNT(*) FILTER (
                WHERE amount - allocated_amount > 0
              )::INTEGER AS outstanding_count,

              COALESCE(
                SUM(amount - allocated_amount) FILTER (
                  WHERE amount - allocated_amount > 0
                ),
                0
              ) AS outstanding_amount

            FROM book_activity
          ),

          transfer_summary AS (
            SELECT COUNT(*)::INTEGER AS transfer_count
            FROM bank_transactions bt
            INNER JOIN locked_reconciliation r
              ON r.organization_id = bt.organization_id
             AND r.bank_account_id = bt.bank_account_id
             AND r.currency = bt.currency
            WHERE bt.transaction_date >= r.statement_start_date
              AND bt.transaction_date <= r.statement_end_date
              AND bt.type = 'transfer'
          ),

          calculated AS (
            SELECT
              r.*,
              ls.unresolved_count,
              bs.total_income,
              bs.total_expenses,
              bs.outstanding_count,
              bs.outstanding_amount,
              ts.transfer_count,

              (
                r.opening_balance
                + bs.total_income
                - bs.total_expenses
              ) AS calculated_book_closing_balance,

              (
                r.closing_balance
                - (
                    r.opening_balance
                    + bs.total_income
                    - bs.total_expenses
                  )
              ) AS calculated_difference

            FROM locked_reconciliation r
            CROSS JOIN line_summary ls
            CROSS JOIN book_summary bs
            CROSS JOIN transfer_summary ts
          ),

          updated AS (
            UPDATE bank_reconciliations r
            SET
              status = 'completed',
              book_closing_balance = c.calculated_book_closing_balance,
              difference_amount = c.calculated_difference,

              difference_acknowledged =
                CASE
                  WHEN c.calculated_difference <> 0 THEN TRUE
                  ELSE FALSE
                END,

              difference_reason =
                CASE
                  WHEN c.calculated_difference <> 0
                  THEN ${differenceReason || null}
                  ELSE NULL
                END,

              difference_acknowledged_by =
                CASE
                  WHEN c.calculated_difference <> 0
                  THEN ${auth.user.userId}
                  ELSE NULL
                END,

              difference_acknowledged_at =
                CASE
                  WHEN c.calculated_difference <> 0
                  THEN NOW()
                  ELSE NULL
                END,

              outstanding_transactions_count =
                c.outstanding_count,

              outstanding_acknowledged =
                CASE
                  WHEN c.outstanding_count > 0 THEN TRUE
                  ELSE FALSE
                END,

              outstanding_reason =
                CASE
                  WHEN c.outstanding_count > 0
                  THEN ${outstandingReason || null}
                  ELSE NULL
                END,

              outstanding_acknowledged_by =
                CASE
                  WHEN c.outstanding_count > 0
                  THEN ${auth.user.userId}
                  ELSE NULL
                END,

              outstanding_acknowledged_at =
                CASE
                  WHEN c.outstanding_count > 0
                  THEN NOW()
                  ELSE NULL
                END,

              completed_at = NOW(),
              completed_by = ${auth.user.userId},
              updated_at = NOW()

            FROM calculated c

            WHERE r.id = c.id
              AND r.organization_id = c.organization_id
              AND c.status = 'draft'
              AND c.statement_status <> 'reconciled'
              AND c.unresolved_count = 0
              AND c.transfer_count = 0

              AND (
                (
                  c.outstanding_count = 0
                  AND ${outstandingAcknowledged} = FALSE
                )
                OR
                (
                  c.outstanding_count > 0
                  AND ${outstandingAcknowledged} = TRUE
                  AND NULLIF(BTRIM(${outstandingReason}), '') IS NOT NULL
                )
              )

              AND (
                (
                  c.calculated_difference = 0
                  AND ${differenceAcknowledged} = FALSE
                )
                OR
                (
                  c.calculated_difference <> 0
                  AND ${differenceAcknowledged} = TRUE
                  AND NULLIF(BTRIM(${differenceReason}), '') IS NOT NULL
                )
              )

            RETURNING r.*
          ),

          updated_statement AS (
            UPDATE bank_statements s
            SET
              status = 'reconciled',
              updated_at = NOW()
            FROM updated r
            WHERE s.id = r.statement_id
              AND s.organization_id = r.organization_id
              AND s.bank_account_id = r.bank_account_id
            RETURNING s.id
          ),

          updated_transactions AS (
            UPDATE bank_transactions bt
            SET
              status = CASE
                WHEN totals.allocated_amount >= bt.amount
                  AND totals.uncompleted_other_statement_count = 0
                  THEN 'reconciled'
                ELSE 'pending'
              END,
              updated_at = NOW()
            FROM (
              SELECT
                source_transaction.id,
                (
                  SELECT COALESCE(SUM(all_matches.allocation_amount), 0)
                  FROM bank_transaction_matches all_matches
                  WHERE all_matches.organization_id = source_transaction.organization_id
                    AND all_matches.bank_account_id = source_transaction.bank_account_id
                    AND all_matches.bank_transaction_id = source_transaction.id
                ) AS allocated_amount,
                (
                  SELECT COUNT(*)::INTEGER
                  FROM bank_transaction_matches other_match
                  INNER JOIN bank_statement_lines other_line
                    ON other_line.id = other_match.statement_line_id
                   AND other_line.organization_id = other_match.organization_id
                   AND other_line.bank_account_id = other_match.bank_account_id
                  LEFT JOIN bank_reconciliations other_reconciliation
                    ON other_reconciliation.organization_id = other_line.organization_id
                   AND other_reconciliation.bank_account_id = other_line.bank_account_id
                   AND other_reconciliation.statement_id = other_line.statement_id
                   AND other_reconciliation.status = 'completed'
                  WHERE other_match.organization_id = source_transaction.organization_id
                    AND other_match.bank_account_id = source_transaction.bank_account_id
                    AND other_match.bank_transaction_id = source_transaction.id
                    AND other_line.statement_id <> completed_reconciliation.statement_id
                    AND other_reconciliation.id IS NULL
                ) AS uncompleted_other_statement_count
              FROM bank_transactions source_transaction
              INNER JOIN bank_transaction_matches current_match
                ON current_match.organization_id = source_transaction.organization_id
               AND current_match.bank_account_id = source_transaction.bank_account_id
               AND current_match.bank_transaction_id = source_transaction.id
              INNER JOIN bank_statement_lines current_line
                ON current_line.id = current_match.statement_line_id
               AND current_line.organization_id = current_match.organization_id
               AND current_line.bank_account_id = current_match.bank_account_id
              INNER JOIN updated completed_reconciliation
                ON completed_reconciliation.organization_id = current_line.organization_id
               AND completed_reconciliation.bank_account_id = current_line.bank_account_id
               AND completed_reconciliation.statement_id = current_line.statement_id
              GROUP BY
                source_transaction.id,
                source_transaction.organization_id,
                source_transaction.bank_account_id,
                completed_reconciliation.statement_id
            ) totals
            WHERE bt.id = totals.id
              AND bt.organization_id = ${auth.organizationId}
            RETURNING bt.id, bt.status
          )

          SELECT
            c.id,
            c.statement_id,
            c.status AS previous_status,
            c.statement_status,
            c.unresolved_count,
            c.transfer_count,
            c.total_income,
            c.total_expenses,
            c.calculated_book_closing_balance,
            c.calculated_difference,
            (c.calculated_difference = 0) AS difference_is_zero,
            c.outstanding_count,
            c.outstanding_amount,
            u.id AS completed_id,
            u.completed_at,
            (SELECT COUNT(*) FROM updated_statement)::INTEGER
              AS statement_updated_count,
            (SELECT COUNT(*) FROM updated_transactions)::INTEGER
              AS transaction_status_updated_count
          FROM calculated c
          LEFT JOIN updated u
            ON u.id = c.id
        `;

        const transactionResults = await sql.transaction([
          lockAccount,
          completeQuery
        ]);

        const resultRows = transactionResults[1] || [];

        if (resultRows.length === 0) {
          return json({
            error: "Reconciliation not found"
          }, 404);
        }

        const result = resultRows[0];

        if (result.completed_id) {
          return json({
            success: true,
            reconciliation_id: result.completed_id,
            statement_id: result.statement_id,
            completed_at: result.completed_at,
            book_closing_balance:
              result.calculated_book_closing_balance,
            difference_amount:
              result.calculated_difference,
            outstanding_transactions_count:
              Number(result.outstanding_count || 0),
            outstanding_amount:
              result.outstanding_amount
          });
        }

        if (result.previous_status === "completed") {
          return json({
            error: "This reconciliation has already been completed."
          }, 409);
        }

        if (result.statement_status === "reconciled") {
          return json({
            error: "This statement has already been reconciled."
          }, 409);
        }

        if (result.previous_status !== "draft") {
          return json({
            error: "Only draft reconciliations can be completed."
          }, 409);
        }

        if (Number(result.unresolved_count || 0) > 0) {
          return json({
            error: "Resolve or explicitly ignore all unmatched and partially matched statement lines before completing reconciliation."
          }, 409);
        }

        if (Number(result.transfer_count || 0) > 0) {
          return json({
            error: "This statement period contains transfers. Transfer reconciliation is not yet supported."
          }, 409);
        }

        if (
          Number(result.outstanding_count || 0) > 0 &&
          !outstandingAcknowledged
        ) {
          return json({
            error: "Outstanding book transactions remain. Acknowledge them and provide a reason before completing reconciliation.",
            outstanding_transactions_count:
              Number(result.outstanding_count || 0),
            outstanding_amount:
              result.outstanding_amount
          }, 400);
        }

        if (
          Number(result.outstanding_count || 0) === 0 &&
          outstandingAcknowledged
        ) {
          return json({
            error: "There are no outstanding transactions to acknowledge."
          }, 400);
        }

        if (
          result.difference_is_zero &&
          differenceAcknowledged
        ) {
          return json({
            error: "There is no balance difference to acknowledge."
          }, 400);
        }

        if (
          !result.difference_is_zero &&
          !differenceAcknowledged
        ) {
          return json({
            error: "A balance difference remains. Acknowledge it and provide a reason before completing reconciliation.",
            difference_amount: result.calculated_difference
          }, 400);
        }

        return json({
          error: "The reconciliation could not be completed. Refresh the reconciliation and try again."
        }, 409);
      }
      // BANK STATEMENT RECONCILIATION PREVIEW
      // ============================================================

      const reconciliationPreviewMatch = path.match(
        /^\/api\/bank-statements\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/reconciliation-preview$/i
      );

      if (
        reconciliationPreviewMatch &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("bank_reconciliations.view");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const statementId = reconciliationPreviewMatch[1];

        const statementRows = await sql`
          SELECT
            s.id,
            s.bank_account_id,
            a.account_name,
            a.bank_name,
            s.statement_start_date,
            s.statement_end_date,
            s.opening_balance,
            s.closing_balance,
            s.currency,
            s.status,
            s.original_file_name,
            s.imported_at
          FROM bank_statements s
          INNER JOIN bank_accounts a
            ON a.id = s.bank_account_id
           AND a.organization_id = s.organization_id
          WHERE s.id = ${statementId}
            AND s.organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (statementRows.length === 0) {
          return json({ error: "Bank statement not found" }, 404);
        }

        const statement = statementRows[0];

        const balanceRows = await sql`
          SELECT
            COALESCE(
              SUM(
                CASE
                  WHEN bt.type = 'income' THEN bt.amount
                  WHEN bt.type = 'expense' THEN -bt.amount
                  ELSE 0
                END
              ),
              0
            )::NUMERIC(20,2) AS net_activity,

            (
              ${statement.opening_balance}::NUMERIC
              +
              COALESCE(
                SUM(
                  CASE
                    WHEN bt.type = 'income' THEN bt.amount
                    WHEN bt.type = 'expense' THEN -bt.amount
                    ELSE 0
                  END
                ),
                0
              )
            )::NUMERIC(20,2) AS book_closing_balance,

            (
              ${statement.closing_balance}::NUMERIC
              -
              (
                ${statement.opening_balance}::NUMERIC
                +
                COALESCE(
                  SUM(
                    CASE
                      WHEN bt.type = 'income' THEN bt.amount
                      WHEN bt.type = 'expense' THEN -bt.amount
                      ELSE 0
                    END
                  ),
                  0
                )
              )
            )::NUMERIC(20,2) AS difference_amount,

            COUNT(*) FILTER (
              WHERE bt.type IN ('income', 'expense')
            )::INTEGER AS book_transaction_count,

            COUNT(*) FILTER (
              WHERE bt.type = 'transfer'
            )::INTEGER AS transfer_count,

            COALESCE(
              SUM(bt.amount) FILTER (
                WHERE bt.type = 'income'
              ),
              0
            )::NUMERIC(20,2) AS total_income,

            COALESCE(
              SUM(bt.amount) FILTER (
                WHERE bt.type = 'expense'
              ),
              0
            )::NUMERIC(20,2) AS total_expenses

          FROM bank_transactions bt
          WHERE bt.organization_id = ${auth.organizationId}
            AND bt.bank_account_id = ${statement.bank_account_id}
            AND bt.currency = ${statement.currency}
            AND bt.transaction_date >= ${statement.statement_start_date}
            AND bt.transaction_date <= ${statement.statement_end_date}
        `;

        const lineSummaryRows = await sql`
          SELECT
            COUNT(*)::INTEGER AS total_lines,

            COUNT(*) FILTER (
              WHERE match_status = 'matched'
            )::INTEGER AS matched_lines,

            COUNT(*) FILTER (
              WHERE match_status = 'partially_matched'
            )::INTEGER AS partially_matched_lines,

            COUNT(*) FILTER (
              WHERE match_status = 'unmatched'
            )::INTEGER AS unmatched_lines,

            COUNT(*) FILTER (
              WHERE match_status = 'ignored'
            )::INTEGER AS ignored_lines

          FROM bank_statement_lines
          WHERE organization_id = ${auth.organizationId}
            AND bank_account_id = ${statement.bank_account_id}
            AND statement_id = ${statementId}
        `;

        const unresolvedLines = await sql`
          SELECT
            id,
            line_number,
            transaction_date,
            description,
            reference,
            amount,
            direction,
            match_status
          FROM bank_statement_lines
          WHERE organization_id = ${auth.organizationId}
            AND bank_account_id = ${statement.bank_account_id}
            AND statement_id = ${statementId}
            AND match_status IN ('unmatched', 'partially_matched')
          ORDER BY line_number ASC
          LIMIT 500
        `;

        const outstandingCountRows = await sql`
          SELECT COUNT(*)::INTEGER AS total
          FROM bank_transactions bt
          LEFT JOIN LATERAL (
            SELECT SUM(m.allocation_amount) AS allocated_amount
            FROM bank_transaction_matches m
            WHERE m.organization_id = bt.organization_id
              AND m.bank_account_id = bt.bank_account_id
              AND m.bank_transaction_id = bt.id
          ) allocations ON TRUE
          WHERE bt.organization_id = ${auth.organizationId}
            AND bt.bank_account_id = ${statement.bank_account_id}
            AND bt.currency = ${statement.currency}
            AND bt.transaction_date >= ${statement.statement_start_date}
            AND bt.transaction_date <= ${statement.statement_end_date}
            AND bt.type IN ('income', 'expense')
            AND bt.amount > COALESCE(allocations.allocated_amount, 0)
        `;

        const outstandingTransactions = await sql`
          SELECT
            bt.id,
            bt.transaction_date,
            bt.description,
            bt.reference,
            bt.amount,
            bt.type,
            bt.status,
            bt.currency,

            COALESCE(
              allocations.allocated_amount,
              0
            ) AS allocated_amount,

            (
              bt.amount - COALESCE(
                allocations.allocated_amount,
                0
              )
            ) AS remaining_amount

          FROM bank_transactions bt

          LEFT JOIN LATERAL (
            SELECT SUM(m.allocation_amount) AS allocated_amount
            FROM bank_transaction_matches m
            WHERE m.organization_id = bt.organization_id
              AND m.bank_account_id = bt.bank_account_id
              AND m.bank_transaction_id = bt.id
          ) allocations ON TRUE

          WHERE bt.organization_id = ${auth.organizationId}
            AND bt.bank_account_id = ${statement.bank_account_id}
            AND bt.currency = ${statement.currency}
            AND bt.transaction_date >= ${statement.statement_start_date}
            AND bt.transaction_date <= ${statement.statement_end_date}
            AND bt.type IN ('income', 'expense')
            AND bt.amount > COALESCE(
              allocations.allocated_amount,
              0
            )

          ORDER BY
            bt.transaction_date ASC,
            bt.created_at ASC
          LIMIT 500
        `;

        const transferTransactions = await sql`
          SELECT
            id,
            transaction_date,
            description,
            reference,
            amount,
            status,
            currency,
            transfer_group_id,
            transfer_direction
          FROM bank_transactions
          WHERE organization_id = ${auth.organizationId}
            AND bank_account_id = ${statement.bank_account_id}
            AND currency = ${statement.currency}
            AND transaction_date >= ${statement.statement_start_date}
            AND transaction_date <= ${statement.statement_end_date}
            AND type = 'transfer'
          ORDER BY transaction_date ASC, created_at ASC
          LIMIT 500
        `;

        const balance = balanceRows[0] || {};
        const lineSummary = lineSummaryRows[0] || {};

        const hasUnsupportedTransfers =
          Number(balance.transfer_count || 0) > 0;

        return json({
          success: true,

          statement,

          balances: {
            opening_balance: statement.opening_balance,
            total_income: balance.total_income,
            total_expenses: balance.total_expenses,
            net_activity: balance.net_activity,
            book_closing_balance: balance.book_closing_balance,
            bank_closing_balance: statement.closing_balance,
            difference_amount: balance.difference_amount,
            difference_formula: "bank_closing_balance - book_closing_balance"
          },

          statement_lines: {
            ...lineSummary,
            unresolved_lines: unresolvedLines,
            unresolved_lines_returned: unresolvedLines.length,
            unresolved_lines_limit: 500,
            unresolved_lines_truncated:
              Number(lineSummary.unmatched_lines || 0) +
              Number(lineSummary.partially_matched_lines || 0) >
              unresolvedLines.length
          },

          book_transactions: {
            total: Number(balance.book_transaction_count || 0),
            outstanding: outstandingTransactions,
            outstanding_count: Number(outstandingCountRows[0]?.total || 0),
            outstanding_returned: outstandingTransactions.length,
            outstanding_limit: 500,
            outstanding_truncated:
              Number(outstandingCountRows[0]?.total || 0) > outstandingTransactions.length
          },

          transfers: {
            count: Number(balance.transfer_count || 0),
            supported: false,
            transactions: transferTransactions,
            transactions_returned: transferTransactions.length,
            transactions_limit: 500,
            transactions_truncated:
              Number(balance.transfer_count || 0) > transferTransactions.length
          },

          warnings: hasUnsupportedTransfers
            ? [
                "This statement period contains transfer transactions. Transfer handling is not yet implemented, so the book balance excludes those transfers."
              ]
            : [],

          ready_for_reconciliation:
            statement.status !== "reconciled" &&
            !hasUnsupportedTransfers &&
            Number(lineSummary.unmatched_lines || 0) === 0 &&
            Number(lineSummary.partially_matched_lines || 0) === 0 &&
            Number(lineSummary.unmatched_lines || 0) +
              Number(lineSummary.partially_matched_lines || 0) <=
              unresolvedLines.length &&
            Number(outstandingCountRows[0]?.total || 0) <=
              outstandingTransactions.length
        });
      }

      // ============================================================
      // BANK STATEMENT MATCH CANDIDATES
      // ============================================================

      const statementCandidatesMatch = path.match(
        /^\/api\/bank-statements\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/match-candidates$/i
      );

      if (
        statementCandidatesMatch &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("bank_matches.view");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const statementId = statementCandidatesMatch[1];
        const lineId = url.searchParams.get("line_id") || "";

        if (
          !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(lineId)
        ) {
          return json({
            error: "A valid statement line ID is required"
          }, 400);
        }

        const lineRows = await sql`
          SELECT
            l.id,
            l.statement_id,
            l.bank_account_id,
            l.transaction_date,
            l.description,
            l.reference,
            l.amount,
            l.direction,
            l.match_status,
            s.statement_start_date,
            s.statement_end_date,
            s.status AS statement_status,
            s.currency
          FROM bank_statement_lines l
          INNER JOIN bank_statements s
            ON s.id = l.statement_id
           AND s.organization_id = l.organization_id
           AND s.bank_account_id = l.bank_account_id
          WHERE l.id = ${lineId}
            AND l.statement_id = ${statementId}
            AND l.organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (lineRows.length === 0) {
          return json({
            error: "Statement line not found"
          }, 404);
        }

        const line = lineRows[0];

        if (line.statement_status === "reconciled") {
          return json({
            error: "This statement has already been reconciled"
          }, 409);
        }

        if (line.match_status === "ignored") {
          return json({
            error: "Ignored statement lines cannot be matched"
          }, 409);
        }

        const candidates = await sql`
          SELECT
            bt.id,
            bt.transaction_date,
            bt.description,
            bt.reference,
            bt.amount,
            bt.type,
            bt.status,
            bt.currency,
            bt.bank_account_id,
            COALESCE(
              allocations.allocated_amount,
              0
            ) AS allocated_amount,
            (
              bt.amount - COALESCE(
                allocations.allocated_amount,
                0
              )
            ) AS remaining_amount
          FROM bank_transactions bt
          LEFT JOIN LATERAL (
            SELECT SUM(m.allocation_amount) AS allocated_amount
            FROM bank_transaction_matches m
            WHERE m.organization_id = bt.organization_id
              AND m.bank_account_id = bt.bank_account_id
              AND m.bank_transaction_id = bt.id
          ) allocations ON TRUE
          WHERE bt.organization_id = ${auth.organizationId}
            AND bt.bank_account_id = ${line.bank_account_id}
            AND bt.currency = ${line.currency}
            AND bt.transaction_date >= ${line.statement_start_date}
            AND bt.transaction_date <= ${line.statement_end_date}
            AND bt.status <> 'reconciled'
            AND (
              (
                ${line.direction} = 'credit'
                AND bt.type = 'income'
              )
              OR
              (
                ${line.direction} = 'debit'
                AND bt.type = 'expense'
              )
            )
            AND bt.amount > COALESCE(
              allocations.allocated_amount,
              0
            )
            AND NOT EXISTS (
              SELECT 1
              FROM bank_transaction_matches existing_match
              WHERE existing_match.organization_id = bt.organization_id
                AND existing_match.bank_account_id = bt.bank_account_id
                AND existing_match.bank_transaction_id = bt.id
                AND existing_match.statement_line_id = ${lineId}
            )
            AND NOT EXISTS (
              SELECT 1
              FROM bank_transaction_matches existing_match
              INNER JOIN bank_statement_lines existing_line
                ON existing_line.id = existing_match.statement_line_id
               AND existing_line.organization_id = existing_match.organization_id
               AND existing_line.bank_account_id = existing_match.bank_account_id
              INNER JOIN bank_reconciliations completed_reconciliation
                ON completed_reconciliation.statement_id = existing_line.statement_id
               AND completed_reconciliation.organization_id = existing_line.organization_id
               AND completed_reconciliation.bank_account_id = existing_line.bank_account_id
               AND completed_reconciliation.status = 'completed'
              WHERE existing_match.organization_id = bt.organization_id
                AND existing_match.bank_account_id = bt.bank_account_id
                AND existing_match.bank_transaction_id = bt.id
            )
          ORDER BY
            bt.transaction_date DESC,
            bt.created_at DESC
          LIMIT 200
        `;

        return json({
          success: true,
          statement_id: statementId,
          line,
          candidates,
          candidate_count: candidates.length
        });
      }
      // ============================================================
      // BANK STATEMENT LINE - CREATE MANUAL MATCH
      // ============================================================

      const statementLineMatchesMatch = path.match(
        /^\/api\/bank-statement-lines\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/matches$/i
      );

      if (
        statementLineMatchesMatch &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("bank_matches.create");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const lineId = statementLineMatchesMatch[1];
        const body = await request.json();

        const transactionId = String(
          body.bank_transaction_id || ""
        ).trim();

        const allocationAmount = String(
          body.allocation_amount ?? ""
        ).trim();

        const notes = String(body.notes || "").trim() || null;

        if (
          !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(transactionId)
        ) {
          return json({
            error: "A valid bank transaction ID is required"
          }, 400);
        }

        if (
          !/^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(allocationAmount) ||
          !/[1-9]/.test(allocationAmount)
        ) {
          return json({
            error: "Allocation amount must be positive and have no more than two decimal places"
          }, 400);
        }

        if (notes && notes.length > 2000) {
          return json({
            error: "Match notes cannot exceed 2,000 characters"
          }, 400);
        }

        const matchedBy = auth.user?.userId;

        if (!matchedBy) {
          return json({
            error: "Authenticated user identity is unavailable"
          }, 401);
        }

        const matchId = crypto.randomUUID();

        // Lock the bank account in a separate first statement.
        // The lock remains held until the complete transaction commits.
        const lockAccount = sql`
          SELECT ba.id
          FROM bank_accounts ba
          INNER JOIN bank_statement_lines l
            ON l.bank_account_id = ba.id
           AND l.organization_id = ba.organization_id
          WHERE l.id = ${lineId}
            AND l.organization_id = ${auth.organizationId}
          FOR UPDATE OF ba
        `;

        // This is deliberately a separate statement after the account lock.
        // Under READ COMMITTED it receives a fresh snapshot after any
        // competing account operation has finished.
        const allocationQuery = sql`
          WITH locked_line AS MATERIALIZED (
            SELECT
              l.id,
              l.organization_id,
              l.bank_account_id,
              l.statement_id,
              l.amount,
              l.direction,
              l.match_status,
              s.statement_start_date,
              s.statement_end_date,
              s.currency,
              s.status AS statement_status
            FROM bank_statement_lines l
            INNER JOIN bank_statements s
              ON s.id = l.statement_id
             AND s.organization_id = l.organization_id
             AND s.bank_account_id = l.bank_account_id
            INNER JOIN bank_accounts ba
              ON ba.id = l.bank_account_id
             AND ba.organization_id = l.organization_id
            WHERE l.id = ${lineId}
              AND l.organization_id = ${auth.organizationId}
            FOR UPDATE OF l, s
          ),

          locked_transaction AS MATERIALIZED (
            SELECT bt.*
            FROM bank_transactions bt
            INNER JOIN locked_line ll
              ON ll.bank_account_id = bt.bank_account_id
            WHERE bt.id = ${transactionId}
              AND bt.organization_id = ${auth.organizationId}
              AND bt.currency = ll.currency
              AND bt.transaction_date >= ll.statement_start_date
              AND bt.transaction_date <= ll.statement_end_date
              AND bt.status <> 'reconciled'
              AND (
                (
                  ll.direction = 'credit'
                  AND bt.type = 'income'
                )
                OR
                (
                  ll.direction = 'debit'
                  AND bt.type = 'expense'
                )
              )
            FOR UPDATE OF bt
          ),

          inserted AS (
            INSERT INTO bank_transaction_matches (
              id,
              organization_id,
              bank_account_id,
              statement_line_id,
              bank_transaction_id,
              allocation_amount,
              match_type,
              matched_at,
              matched_by,
              notes
            )
            SELECT
              ${matchId},
              ll.organization_id,
              ll.bank_account_id,
              ll.id,
              bt.id,
              ${allocationAmount}::NUMERIC,
              'manual',
              NOW(),
              ${matchedBy},
              ${notes}
            FROM locked_line ll
            CROSS JOIN locked_transaction bt
            WHERE ll.statement_status <> 'reconciled'
              AND ll.match_status <> 'ignored'

              AND NOT EXISTS (
                SELECT 1
                FROM bank_reconciliations r
                WHERE r.organization_id = ll.organization_id
                  AND r.bank_account_id = ll.bank_account_id
                  AND r.statement_id = ll.statement_id
                  AND r.status = 'completed'
              )

              AND NOT EXISTS (
                SELECT 1
                FROM bank_transaction_matches existing_match
                INNER JOIN bank_statement_lines existing_line
                  ON existing_line.id = existing_match.statement_line_id
                 AND existing_line.organization_id = existing_match.organization_id
                 AND existing_line.bank_account_id = existing_match.bank_account_id
                INNER JOIN bank_reconciliations completed_reconciliation
                  ON completed_reconciliation.statement_id = existing_line.statement_id
                 AND completed_reconciliation.organization_id = existing_line.organization_id
                 AND completed_reconciliation.bank_account_id = existing_line.bank_account_id
                 AND completed_reconciliation.status = 'completed'
                WHERE existing_match.organization_id = bt.organization_id
                  AND existing_match.bank_account_id = bt.bank_account_id
                  AND existing_match.bank_transaction_id = bt.id
              )

              AND ${allocationAmount}::NUMERIC <= (
                ll.amount - COALESCE(
                  (
                    SELECT SUM(m.allocation_amount)
                    FROM bank_transaction_matches m
                    WHERE m.organization_id = ll.organization_id
                      AND m.bank_account_id = ll.bank_account_id
                      AND m.statement_line_id = ll.id
                  ),
                  0
                )
              )

              AND ${allocationAmount}::NUMERIC <= (
                bt.amount - COALESCE(
                  (
                    SELECT SUM(m.allocation_amount)
                    FROM bank_transaction_matches m
                    WHERE m.organization_id = bt.organization_id
                      AND m.bank_account_id = bt.bank_account_id
                      AND m.bank_transaction_id = bt.id
                  ),
                  0
                )
              )

            ON CONFLICT (statement_line_id, bank_transaction_id)
            DO NOTHING

            RETURNING *
          ),

          updated_line AS (
            UPDATE bank_statement_lines l
            SET match_status = CASE
              WHEN totals.allocated_amount >= l.amount
                THEN 'matched'
              WHEN totals.allocated_amount > 0
                THEN 'partially_matched'
              ELSE 'unmatched'
            END
            FROM (
              SELECT
                ll.id,
                COALESCE(
                  (
                    SELECT SUM(m.allocation_amount)
                    FROM bank_transaction_matches m
                    WHERE m.organization_id = ll.organization_id
                      AND m.bank_account_id = ll.bank_account_id
                      AND m.statement_line_id = ll.id
                  ),
                  0
                ) + i.allocation_amount AS allocated_amount
              FROM locked_line ll
              CROSS JOIN inserted i
            ) totals
            WHERE l.id = totals.id
              AND l.organization_id = ${auth.organizationId}
              AND l.match_status <> 'ignored'
            RETURNING l.id, l.match_status
          )

          SELECT
            ll.id AS line_id,
            ll.statement_status,
            ll.match_status AS original_line_match_status,
            lt.id AS eligible_transaction_id,
            i.id AS inserted_match_id,
            ul.match_status AS updated_line_match_status
          FROM locked_line ll
          LEFT JOIN locked_transaction lt ON TRUE
          LEFT JOIN inserted i ON TRUE
          LEFT JOIN updated_line ul ON ul.id = ll.id
        `;

        // Both statements execute in one database transaction.
        // The account lock is held while the allocation and status updates run.
        await sql.transaction([
          lockAccount,
          allocationQuery
        ]);

        // Retrieve the exact inserted allocation by its generated UUID.
        const matchRows = await sql`
          SELECT
            m.id,
            m.organization_id,
            m.bank_account_id,
            m.statement_line_id,
            m.bank_transaction_id,
            m.allocation_amount,
            m.match_type,
            m.matched_at,
            m.matched_by,
            m.notes,
            l.match_status AS line_match_status,
            bt.status AS transaction_status
          FROM bank_transaction_matches m
          INNER JOIN bank_statement_lines l
            ON l.id = m.statement_line_id
           AND l.organization_id = m.organization_id
           AND l.bank_account_id = m.bank_account_id
          INNER JOIN bank_transactions bt
            ON bt.id = m.bank_transaction_id
           AND bt.organization_id = m.organization_id
           AND bt.bank_account_id = m.bank_account_id
          WHERE m.id = ${matchId}
            AND m.organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (matchRows.length === 0) {
          const lineRows = await sql`
            SELECT
              l.id,
              l.match_status,
              s.status AS statement_status
            FROM bank_statement_lines l
            INNER JOIN bank_statements s
              ON s.id = l.statement_id
             AND s.organization_id = l.organization_id
             AND s.bank_account_id = l.bank_account_id
            WHERE l.id = ${lineId}
              AND l.organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (lineRows.length === 0) {
            return json({
              error: "Statement line not found"
            }, 404);
          }

          if (lineRows[0].statement_status === "reconciled") {
            return json({
              error: "This statement has already been reconciled and cannot be changed"
            }, 409);
          }

          if (lineRows[0].match_status === "ignored") {
            return json({
              error: "An ignored statement line cannot be matched"
            }, 409);
          }

          return json({
            error: "Match could not be created. Check the transaction, account, currency, direction, remaining amounts, and reconciliation status."
          }, 409);
        }

        return json({
          success: true,
          message: "Bank statement line matched successfully",
          match: matchRows[0]
        }, 201);
      }
      // ============================================================
      // BANK STATEMENT LINE - REMOVE MATCH ALLOCATION
      // ============================================================

      const statementLineMatchDeleteMatch = path.match(
        /^\/api\/bank-transaction-matches\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i
      );

      if (
        statementLineMatchDeleteMatch &&
        request.method === "DELETE"
      ) {
        const permission = await requirePermission("bank_matches.delete");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        let body;

        try {
          body = await request.json();
        } catch {
          return json({
            error: "A removal reason is required in the JSON request body"
          }, 400);
        }

        const reason =
          typeof body?.reason === "string" ? body.reason.trim() : "";

        if (!reason || reason.length > 1000) {
          return json({
            error: "A removal reason between 1 and 1000 characters is required"
          }, 400);
        }

        const matchId = statementLineMatchDeleteMatch[1];

        // Lock the owning account first, matching the lock order used by
        // allocation, ignore, transaction editing and reconciliation.
        const lockAccount = sql`
          SELECT ba.id
          FROM bank_accounts ba
          INNER JOIN bank_transaction_matches m
            ON m.bank_account_id = ba.id
           AND m.organization_id = ba.organization_id
          WHERE m.id = ${matchId}
            AND m.organization_id = ${auth.organizationId}
          FOR UPDATE OF ba
        `;

        const removeQuery = sql`
          WITH locked_match AS MATERIALIZED (
            SELECT
              m.id,
              m.organization_id,
              m.bank_account_id,
              m.statement_line_id,
              m.bank_transaction_id,
              l.amount AS line_amount,
              l.match_status,
              s.status AS statement_status,
              EXISTS (
                SELECT 1
                FROM bank_reconciliations r
                WHERE r.organization_id = m.organization_id
                  AND r.bank_account_id = m.bank_account_id
                  AND r.statement_id = l.statement_id
                  AND r.status = 'completed'
              ) AS has_completed_reconciliation
            FROM bank_transaction_matches m
            INNER JOIN bank_statement_lines l
              ON l.id = m.statement_line_id
             AND l.organization_id = m.organization_id
             AND l.bank_account_id = m.bank_account_id
            INNER JOIN bank_statements s
              ON s.id = l.statement_id
             AND s.organization_id = l.organization_id
             AND s.bank_account_id = l.bank_account_id
            WHERE m.id = ${matchId}
              AND m.organization_id = ${auth.organizationId}
            FOR UPDATE OF m, l, s
          ),

          deleted AS (
            DELETE FROM bank_transaction_matches m
            USING locked_match lm
            WHERE m.id = lm.id
              AND lm.statement_status <> 'reconciled'
              AND lm.has_completed_reconciliation = FALSE
            RETURNING
              m.id,
              m.organization_id,
              m.bank_account_id,
              m.statement_line_id,
              m.bank_transaction_id
          ),

          updated_line AS (
            UPDATE bank_statement_lines l
            SET match_status = CASE
              WHEN totals.allocated_amount >= l.amount THEN 'matched'
              WHEN totals.allocated_amount > 0 THEN 'partially_matched'
              ELSE 'unmatched'
            END
            FROM deleted d
            CROSS JOIN LATERAL (
              SELECT COALESCE(SUM(m.allocation_amount), 0) AS allocated_amount
              FROM bank_transaction_matches m
              WHERE m.organization_id = d.organization_id
                AND m.bank_account_id = d.bank_account_id
                AND m.statement_line_id = d.statement_line_id
                AND m.id <> d.id
            ) totals
            WHERE l.id = d.statement_line_id
              AND l.organization_id = d.organization_id
              AND l.bank_account_id = d.bank_account_id
              AND l.match_status <> 'ignored'
            RETURNING l.id, l.match_status
          ),

          updated_transaction AS (
            UPDATE bank_transactions bt
            SET
              status = CASE
                WHEN totals.allocated_amount >= bt.amount
                  AND totals.uncompleted_match_count = 0
                  THEN 'reconciled'
                ELSE 'pending'
              END,
              updated_at = NOW()
            FROM deleted d
            CROSS JOIN LATERAL (
              SELECT
                COALESCE(SUM(m.allocation_amount), 0) AS allocated_amount,
                COUNT(*) FILTER (
                  WHERE r.id IS NULL
                )::INTEGER AS uncompleted_match_count
              FROM bank_transaction_matches m
              INNER JOIN bank_statement_lines l
                ON l.id = m.statement_line_id
               AND l.organization_id = m.organization_id
               AND l.bank_account_id = m.bank_account_id
              LEFT JOIN bank_reconciliations r
                ON r.organization_id = l.organization_id
               AND r.bank_account_id = l.bank_account_id
               AND r.statement_id = l.statement_id
               AND r.status = 'completed'
              WHERE m.organization_id = d.organization_id
                AND m.bank_account_id = d.bank_account_id
                AND m.bank_transaction_id = d.bank_transaction_id
                AND m.id <> d.id
            ) totals
            WHERE bt.id = d.bank_transaction_id
              AND bt.organization_id = d.organization_id
              AND bt.bank_account_id = d.bank_account_id
            RETURNING bt.id, bt.status
          )

          SELECT
            lm.id AS existing_match_id,
            lm.statement_status,
            lm.has_completed_reconciliation,
            d.id AS deleted_match_id,
            ul.match_status AS updated_line_match_status,
            ut.status AS updated_transaction_status
          FROM locked_match lm
          LEFT JOIN deleted d ON d.id = lm.id
          LEFT JOIN updated_line ul
            ON ul.id = lm.statement_line_id
          LEFT JOIN updated_transaction ut
            ON ut.id = lm.bank_transaction_id
        `;

        const setRemovalContext = sql`
          SELECT
            set_config(
              'app.bank_match_removal_actor',
              ${auth.user.id}::text,
              TRUE
            ),
            set_config(
              'app.bank_match_removal_reason',
              ${reason},
              TRUE
            ),
            set_config(
              'app.bank_match_removal_source',
              'worker',
              TRUE
            )
        `;

        const transactionResults = await sql.transaction([
          lockAccount,
          setRemovalContext,
          removeQuery
        ]);

        const rows = transactionResults[2] || [];

        if (rows.length === 0) {
          return json({ error: "Match allocation not found" }, 404);
        }

        const result = rows[0];

        if (!result.deleted_match_id) {
          if (
            result.statement_status === "reconciled" ||
            result.has_completed_reconciliation
          ) {
            return json({
              error: "This match belongs to a completed reconciliation and cannot be removed."
            }, 409);
          }

          return json({
            error: "The match allocation could not be removed. Refresh and try again."
          }, 409);
        }

        return json({
          success: true,
          message: "Match allocation removed successfully",
          match_id: result.deleted_match_id,
          line_match_status: result.updated_line_match_status,
          transaction_status: result.updated_transaction_status
        });
      }

      // BANK STATEMENT LINE - LIST MATCHES
      // ============================================================

      const statementLineMatchesGetMatch = path.match(
        /^\/api\/bank-statement-lines\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/matches$/i
      );

      if (
        statementLineMatchesGetMatch &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("bank_matches.view");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const lineId = statementLineMatchesGetMatch[1];

        const lineRows = await sql`
          SELECT
            l.id,
            l.statement_id,
            l.bank_account_id,
            l.transaction_date,
            l.description,
            l.reference,
            l.amount,
            l.direction,
            l.match_status,
            s.currency,
            s.status AS statement_status
          FROM bank_statement_lines l
          INNER JOIN bank_statements s
            ON s.id = l.statement_id
           AND s.organization_id = l.organization_id
           AND s.bank_account_id = l.bank_account_id
          WHERE l.id = ${lineId}
            AND l.organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (lineRows.length === 0) {
          return json({
            error: "Statement line not found"
          }, 404);
        }

        const line = lineRows[0];

        const matches = await sql`
          SELECT
            m.id,
            m.statement_line_id,
            m.bank_transaction_id,
            m.allocation_amount,
            m.match_type,
            m.confidence_score,
            m.matched_at,
            m.matched_by,
            m.notes,
            bt.transaction_date,
            bt.description AS transaction_description,
            bt.reference AS transaction_reference,
            bt.amount AS transaction_amount,
            bt.type AS transaction_type,
            bt.status AS transaction_status,
            bt.currency,
            COALESCE(
              transaction_totals.allocated_amount,
              0
            ) AS transaction_allocated_amount,
            (
              bt.amount - COALESCE(
                transaction_totals.allocated_amount,
                0
              )
            ) AS transaction_remaining_amount
          FROM bank_transaction_matches m
          INNER JOIN bank_transactions bt
            ON bt.id = m.bank_transaction_id
           AND bt.organization_id = m.organization_id
           AND bt.bank_account_id = m.bank_account_id
          LEFT JOIN LATERAL (
            SELECT SUM(allocation_amount) AS allocated_amount
            FROM bank_transaction_matches all_matches
            WHERE all_matches.organization_id = m.organization_id
              AND all_matches.bank_account_id = m.bank_account_id
              AND all_matches.bank_transaction_id = m.bank_transaction_id
          ) transaction_totals ON TRUE
          WHERE m.organization_id = ${auth.organizationId}
            AND m.bank_account_id = ${line.bank_account_id}
            AND m.statement_line_id = ${lineId}
          ORDER BY m.matched_at ASC, m.id ASC
        `;

        const totals = await sql`
          SELECT
            COALESCE(SUM(allocation_amount), 0) AS allocated_amount,
            ${line.amount}::NUMERIC -
              COALESCE(SUM(allocation_amount), 0) AS remaining_amount
          FROM bank_transaction_matches
          WHERE organization_id = ${auth.organizationId}
            AND bank_account_id = ${line.bank_account_id}
            AND statement_line_id = ${lineId}
        `;

        return json({
          success: true,
          line,
          matches,
          match_count: matches.length,
          allocated_amount: totals[0].allocated_amount,
          remaining_amount: totals[0].remaining_amount
        });
      }
      // BANK STATEMENT LINE - IGNORE
      // ============================================================

      const statementLineIgnoreMatch = path.match(
        /^\/api\/bank-statement-lines\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/ignore$/i
      );

      if (
        statementLineIgnoreMatch &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("bank_statement_lines.ignore");
        if (permission.error) return permission.error;
        const { auth } = permission;
        if (auth.error) return auth.error;

        const lineId = statementLineIgnoreMatch[1];
        const body = await request.json().catch(() => null);

        if (
          !body ||
          typeof body !== "object" ||
          Array.isArray(body) ||
          typeof body.reason !== "string"
        ) {
          return json({
            error: "A valid JSON object with a reason is required"
          }, 400);
        }

        const reason = body.reason.trim();

        if (!reason || reason.length > 1000) {
          return json({
            error: "An ignore reason is required and must not exceed 1000 characters"
          }, 400);
        }

        const lockAccount = sql`
          SELECT ba.id
          FROM bank_accounts ba
          INNER JOIN bank_statement_lines l
            ON l.bank_account_id = ba.id
           AND l.organization_id = ba.organization_id
          WHERE l.id = ${lineId}
            AND l.organization_id = ${auth.organizationId}
          FOR UPDATE OF ba
        `;

        const ignoreLine = sql`
          UPDATE bank_statement_lines l
          SET
            match_status = 'ignored',
            ignored_at = NOW(),
            ignored_by = ${auth.user.userId},
            ignore_reason = ${reason}
          FROM bank_statements s
          WHERE l.id = ${lineId}
            AND l.organization_id = ${auth.organizationId}
            AND s.id = l.statement_id
            AND s.organization_id = l.organization_id
            AND s.bank_account_id = l.bank_account_id
            AND s.status <> 'reconciled'
            AND l.match_status = 'unmatched'
            AND NOT EXISTS (
              SELECT 1
              FROM bank_transaction_matches m
              WHERE m.organization_id = l.organization_id
                AND m.bank_account_id = l.bank_account_id
                AND m.statement_line_id = l.id
            )
          RETURNING
            l.id,
            l.statement_id,
            l.transaction_date,
            l.description,
            l.amount,
            l.direction,
            l.match_status,
            l.ignored_at,
            l.ignored_by,
            l.ignore_reason
        `;

        const transactionResults = await sql.transaction([
          lockAccount,
          ignoreLine
        ]);

        const ignoredRows = transactionResults[1] || [];

        if (ignoredRows.length === 0) {
          const currentRows = await sql`
            SELECT
              l.id,
              l.match_status,
              s.status AS statement_status,
              EXISTS (
                SELECT 1
                FROM bank_transaction_matches m
                WHERE m.organization_id = l.organization_id
                  AND m.bank_account_id = l.bank_account_id
                  AND m.statement_line_id = l.id
              ) AS has_matches
            FROM bank_statement_lines l
            INNER JOIN bank_statements s
              ON s.id = l.statement_id
             AND s.organization_id = l.organization_id
             AND s.bank_account_id = l.bank_account_id
            WHERE l.id = ${lineId}
              AND l.organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (currentRows.length === 0) {
            return json({
              error: "Statement line not found"
            }, 404);
          }

          const current = currentRows[0];

          if (current.statement_status === "reconciled") {
            return json({
              error: "A completed statement cannot be modified"
            }, 409);
          }

          if (current.has_matches) {
            return json({
              error: "A statement line with allocations cannot be ignored"
            }, 409);
          }

          if (current.match_status !== "unmatched") {
            return json({
              error: "Only unmatched statement lines can be ignored"
            }, 409);
          }

          return json({
            error: "The statement line could not be ignored. Refresh and try again."
          }, 409);
        }

        return json({
          success: true,
          message: "Statement line ignored successfully",
          line: ignoredRows[0]
        });
      }
      // EMAIL REPORTS - GET
      // ============================================================

      if (
        path === "/api/email-reports" &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("email_reports.view");
        if (permission.error) return permission.error;
        const { auth } = permission;

        if (auth.error) return auth.error;

        const rows = await sql`
          SELECT
            id,
            organization_id,
            email,
            report_type,
            scheduled_for,
            frequency,
            status,
            created_at,
            updated_at
          FROM email_reports
          WHERE organization_id = ${auth.organizationId}
          ORDER BY created_at DESC
        `;

        return json({
          reports: rows,
        });
      }

      // ============================================================
      // EMAIL REPORTS - POST
      // ============================================================

      if (
        path === "/api/email-reports" &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("email_reports.create");
        if (permission.error) return permission.error;
        const { auth } = permission;

        if (auth.error) return auth.error;

        const body = await request.json();

        const email = String(body.email || "")
          .trim()
          .toLowerCase();

        const reportType = String(
          body.report_type || ""
        ).trim();

        const scheduledFor =
          body.scheduled_for || null;

        const frequency = String(
          body.frequency || "monthly"
        ).trim();

        const status = String(
          body.status || "pending"
        ).trim();

        if (!email) {
          return json(
            { error: "Email address is required" },
            400
          );
        }

        if (!reportType) {
          return json(
            { error: "Report type is required" },
            400
          );
        }

        const result = await sql`
          INSERT INTO email_reports (
            organization_id,
            email,
            report_type,
            scheduled_for,
            frequency,
            status
          )
          VALUES (
            ${auth.organizationId},
            ${email},
            ${reportType},
            ${scheduledFor},
            ${frequency},
            ${status}
          )
          RETURNING
            id,
            organization_id,
            email,
            report_type,
            scheduled_for,
            frequency,
            status,
            created_at,
            updated_at
        `;

        return json(
          {
            report: result[0],
          },
          201
        );
      }

      const emailReportMatch = path.match(
        /^\/api\/email-reports\/([^/]+)$/
      );

      // ============================================================
      // EMAIL REPORTS - PUT
      // ============================================================

      if (
        emailReportMatch &&
        request.method === "PUT"
      ) {
        const permission = await requirePermission("email_reports.update");
        if (permission.error) return permission.error;
        const { auth } = permission;

        if (auth.error) return auth.error;

        const reportId = emailReportMatch[1];

        const body = await request.json();

        const email = String(body.email || "")
          .trim()
          .toLowerCase();

        const reportType = String(
          body.report_type || ""
        ).trim();

        const scheduledFor =
          body.scheduled_for || null;

        const frequency = String(
          body.frequency || "monthly"
        ).trim();

        const status = String(
          body.status || "pending"
        ).trim();

        if (!email) {
          return json(
            { error: "Email address is required" },
            400
          );
        }

        if (!reportType) {
          return json(
            { error: "Report type is required" },
            400
          );
        }

        const result = await sql`
          UPDATE email_reports
          SET
            email = ${email},
            report_type = ${reportType},
            scheduled_for = ${scheduledFor},
            frequency = ${frequency},
            status = ${status},
            updated_at = NOW()

          WHERE id = ${reportId}
            AND organization_id = ${auth.organizationId}

          RETURNING
            id,
            organization_id,
            email,
            report_type,
            scheduled_for,
            frequency,
            status,
            created_at,
            updated_at
        `;

        if (result.length === 0) {
          return json(
            { error: "Email report not found" },
            404
          );
        }

        return json({
          report: result[0],
        });
      }

      // ============================================================
      // EMAIL REPORTS - DELETE
      // ============================================================

      if (
        emailReportMatch &&
        request.method === "DELETE"
      ) {
        const permission = await requirePermission("email_reports.delete");
        if (permission.error) return permission.error;
        const { auth } = permission;

        if (auth.error) return auth.error;

        const reportId = emailReportMatch[1];

        const result = await sql`
          DELETE FROM email_reports
          WHERE id = ${reportId}
            AND organization_id = ${auth.organizationId}
          RETURNING id
        `;

        if (result.length === 0) {
          return json(
            { error: "Email report not found" },
            404
          );
        }

        return json({
          success: true,
          id: result[0].id,
        });
      }

      const emailReportStatusMatch =
        path.match(
          /^\/api\/email-reports\/([^/]+)\/status$/
        );

      // ============================================================
      // EMAIL REPORTS - PATCH STATUS
      // ============================================================

      if (
        emailReportStatusMatch &&
        request.method === "PATCH"
      ) {
        const permission = await requirePermission("email_reports.status.update");
        if (permission.error) return permission.error;
        const { auth } = permission;

        if (auth.error) return auth.error;

        const reportId =
          emailReportStatusMatch[1];

        const body = await request.json();

        const status = String(
          body.status || ""
        ).trim();

        if (!status) {
          return json(
            { error: "Status is required" },
            400
          );
        }

        const result = await sql`
          UPDATE email_reports
          SET
            status = ${status},
            updated_at = NOW()

          WHERE id = ${reportId}
            AND organization_id = ${auth.organizationId}

          RETURNING
            id,
            organization_id,
            email,
            report_type,
            scheduled_for,
            frequency,
            status,
            created_at,
            updated_at
        `;

        if (result.length === 0) {
          return json(
            { error: "Email report not found" },
            404
          );
        }

        return json({
          report: result[0],
        });
      }

      // ============================================================
      // QUOTATIONS - GET
      // ============================================================

      if (
        path === "/api/quotations" &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("quotations.view");

        if (permission.error) return permission.error;
        const { auth } = permission;

          const rows = await sql`
          SELECT
            q.id,
            q.organization_id,
            q.customer_id,
            q.person_id,
            CASE
              WHEN p.entity_kind = 'Organization'
                THEN COALESCE(
                  NULLIF(p.organization_name, ''),
                  'Unnamed organization'
                )
              ELSE COALESCE(
                NULLIF(BTRIM(CONCAT_WS(' ', p.first_name, p.last_name)), ''),
                NULLIF(p.organization_name, ''),
                c.name,
                'Unnamed person'
              )
            END AS customer_name,
            COALESCE(p.email, c.email) AS customer_email,
            q.quotation_number,
            q.quotation_date,
            q.expiry_date,
            q.status,
            q.subtotal,
            q.discount,
            q.tax,
            q.total_amount,
            q.currency,
            q.notes,
            q.terms,
            q.created_at,
            q.updated_at,
            COUNT(qi.id)::int AS item_count

          FROM quotations q

          LEFT JOIN people p
            ON p.id = q.person_id
           AND p.organization_id = q.organization_id

          LEFT JOIN customers c
            ON c.id = q.customer_id

          LEFT JOIN quotation_items qi
            ON qi.quotation_id = q.id

          WHERE q.organization_id = ${auth.organizationId}

          GROUP BY
            q.id,
            q.organization_id,
            q.customer_id,
            q.person_id,
            c.name,
            c.email,
            p.entity_kind,
            p.organization_name,
            p.first_name,
            p.last_name,
            p.email,
            q.quotation_number,
            q.quotation_date,
            q.expiry_date,
            q.status,
            q.subtotal,
            q.discount,
            q.tax,
            q.total_amount,
            q.currency,
            q.notes,
            q.terms,
            q.created_at,
            q.updated_at

          ORDER BY q.created_at DESC
        `;

          return json({
            quotations: rows,
          });
      }

      const quotationIdMatch = path.match(
        /^\/api\/quotations\/([^/]+)$/
      );

      // ============================================================
      // QUOTATIONS - GET ONE
      // ============================================================

      if (
        quotationIdMatch &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("quotations.view");

        if (permission.error) return permission.error;
        const { auth } = permission;

        const quotationId =
          quotationIdMatch[1];

        const quotationResult = await sql`
          SELECT
            q.id,
            q.organization_id,
            q.customer_id,
            q.person_id,
            CASE
              WHEN p.entity_kind = 'Organization'
                THEN COALESCE(
                  NULLIF(p.organization_name, ''),
                  'Unnamed organization'
                )
              ELSE COALESCE(
                NULLIF(BTRIM(CONCAT_WS(' ', p.first_name, p.last_name)), ''),
                NULLIF(p.organization_name, ''),
                c.name,
                'Unnamed person'
              )
            END AS customer_name,
            COALESCE(p.email, c.email) AS customer_email,
            COALESCE(p.phone, c.phone) AS customer_phone,
            q.quotation_number,
            q.quotation_date,
            q.expiry_date,
            q.status,
            q.subtotal,
            q.discount,
            q.tax,
            q.total_amount,
            q.currency,
            q.notes,
            q.terms,
            q.created_at,
            q.updated_at

          FROM quotations q

          LEFT JOIN people p
            ON p.id = q.person_id
           AND p.organization_id = q.organization_id

          LEFT JOIN customers c
            ON c.id = q.customer_id

          WHERE q.id = ${quotationId}
            AND q.organization_id = ${auth.organizationId}

          LIMIT 1
        `;

        if (quotationResult.length === 0) {
          return json(
            { error: "Quotation not found" },
            404
          );
        }

        const items = await sql`
          SELECT
            qi.id,
            qi.quotation_id,
            qi.product_id,
            p.name AS product_name,
            qi.description,
            qi.quantity,
            qi.unit_price,
            qi.discount,
            qi.tax,
            qi.line_total,
            qi.created_at

          FROM quotation_items qi

          LEFT JOIN products p
            ON p.id = qi.product_id

          WHERE qi.quotation_id = ${quotationId}

          ORDER BY qi.created_at ASC
        `;

        return json({
          quotation: quotationResult[0],
          items,
        });
      }

      // ============================================================
      // QUOTATIONS - POST
      // ============================================================

      if (
        path === "/api/quotations" &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("quotations.create");

        if (permission.error) return permission.error;
        const { auth } = permission;

        const body = await request.json();

        const quotationNumber = String(
          body.quotation_number || ""
        ).trim();

        if (!quotationNumber) {
          return json(
            {
              error:
                "Quotation number is required",
            },
            400
          );
        }

        const personId =
          body.person_id || null;

        const customerId =
          personId
            ? null
            : body.customer_id || null;

        if (personId) {
          const personResult = await sql`
            SELECT id
            FROM people
            WHERE id = ${personId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (personResult.length === 0) {
            return json(
              {
                error:
                  "Person not found or does not belong to this organization",
              },
              400
            );
          }
        }

        if (customerId) {
          const customerResult = await sql`
            SELECT id
            FROM customers
            WHERE id = ${customerId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (customerResult.length === 0) {
            return json(
              {
                error:
                  "Customer not found or does not belong to this organization",
              },
              400
            );
          }
        }

        const existingQuotation = await sql`
          SELECT id
          FROM quotations
          WHERE organization_id = ${auth.organizationId}
            AND quotation_number = ${quotationNumber}
          LIMIT 1
        `;

        if (existingQuotation.length > 0) {
          return json(
            {
              error:
                "Quotation number already exists",
            },
            409
          );
        }

        const quotationDate =
          body.quotation_date ||
          new Date().toISOString().slice(0, 10);

        const expiryDate =
          body.expiry_date || null;

        const status = String(
          body.status || "draft"
        ).trim();

        const allowedStatuses = [
          "draft",
          "sent",
          "accepted",
          "rejected",
          "expired",
        ];

        if (!allowedStatuses.includes(status)) {
          return json(
            {
              error:
                "Invalid quotation status",
            },
            400
          );
        }

        const items = Array.isArray(body.items)
          ? body.items
          : [];

        if (items.length === 0) {
          return json(
            {
              error:
                "At least one quotation item is required",
            },
            400
          );
        }

        const calculatedItems = [];

        let subtotal = 0;
        let itemDiscountTotal = 0;
        let itemTaxTotal = 0;

        for (
          let index = 0;
          index < items.length;
          index++
        ) {
          const item = items[index];

          const quantity = Number(
            item.quantity ?? 1
          );

          const unitPrice = Number(
            item.unit_price ?? 0
          );

          const itemDiscount = Number(
            item.discount ?? 0
          );

          const itemTax = Number(
            item.tax ?? 0
          );

          const description = String(
            item.description ||
              item.product_name ||
              ""
          ).trim();

          if (!description) {
            return json(
              {
                error:
                  `Quotation item ${
                    index + 1
                  } requires a description`,
              },
              400
            );
          }

          if (
            !Number.isFinite(quantity) ||
            quantity <= 0
          ) {
            return json(
              {
                error:
                  `Quotation item ${
                    index + 1
                  } has an invalid quantity`,
              },
              400
            );
          }

          if (
            !Number.isFinite(unitPrice) ||
            unitPrice < 0
          ) {
            return json(
              {
                error:
                  `Quotation item ${
                    index + 1
                  } has an invalid unit price`,
              },
              400
            );
          }

          if (
            !Number.isFinite(itemDiscount) ||
            itemDiscount < 0
          ) {
            return json(
              {
                error:
                  `Quotation item ${
                    index + 1
                  } has an invalid discount`,
              },
              400
            );
          }

          if (
            !Number.isFinite(itemTax) ||
            itemTax < 0
          ) {
            return json(
              {
                error:
                  `Quotation item ${
                    index + 1
                  } has an invalid tax`,
              },
              400
            );
          }

          const productId =
            item.product_id || null;

          if (productId) {
            const productResult = await sql`
              SELECT
                id,
                name,
                price,
                currency
              FROM products
              WHERE id = ${productId}
                AND organization_id = ${auth.organizationId}
              LIMIT 1
            `;

            if (productResult.length === 0) {
              return json(
                {
                  error:
                    `Product for quotation item ${
                      index + 1
                    } was not found in this organization`,
                },
                400
              );
            }
          }

          const gross =
            quantity * unitPrice;

          const netBeforeTax =
            Math.max(
              0,
              gross - itemDiscount
            );

          const lineTotal =
            netBeforeTax + itemTax;

          subtotal += gross;
          itemDiscountTotal += itemDiscount;
          itemTaxTotal += itemTax;

          calculatedItems.push({
            productId,
            description,
            quantity,
            unitPrice,
            discount: itemDiscount,
            tax: itemTax,
            lineTotal,
          });
        }

        const headerDiscount = Number(
          body.discount ?? 0
        );

        const headerTax = Number(
          body.tax ?? 0
        );

        if (
          !Number.isFinite(headerDiscount) ||
          headerDiscount < 0
        ) {
          return json(
            {
              error:
                "Invalid quotation discount",
            },
            400
          );
        }

        if (
          !Number.isFinite(headerTax) ||
          headerTax < 0
        ) {
          return json(
            {
              error:
                "Invalid quotation tax",
            },
            400
          );
        }

        const totalDiscount =
          itemDiscountTotal +
          headerDiscount;

        const totalTax =
          itemTaxTotal +
          headerTax;

        const totalAmount = Math.max(
          0,
          subtotal -
            totalDiscount +
            totalTax
        );

        let currency = String(
          body.currency || ""
        ).trim();

        if (!currency) {
          const organizationResult = await sql`
            SELECT currency
            FROM organizations
            WHERE id = ${auth.organizationId}
            LIMIT 1
          `;

          currency =
            organizationResult[0]?.currency ||
            "ZAR";
        }

        const notes =
          body.notes || null;

        const terms =
          body.terms || null;

        const quotationResult = await sql`
          INSERT INTO quotations (
            organization_id,
            customer_id,
            person_id,
            quotation_number,
            quotation_date,
            expiry_date,
            status,
            subtotal,
            discount,
            tax,
            total_amount,
            currency,
            notes,
            terms
          )
          VALUES (
            ${auth.organizationId},
            ${customerId},
            ${personId},
            ${quotationNumber},
            ${quotationDate},
            ${expiryDate},
            ${status},
            ${subtotal},
            ${totalDiscount},
            ${totalTax},
            ${totalAmount},
            ${currency},
            ${notes},
            ${terms}
          )
          RETURNING *
        `;

        const quotation =
          quotationResult[0];

        const insertedItems = [];

        try {
          for (
            const item of calculatedItems
          ) {
            const itemResult = await sql`
              INSERT INTO quotation_items (
                quotation_id,
                product_id,
                description,
                quantity,
                unit_price,
                discount,
                tax,
                line_total
              )
              VALUES (
                ${quotation.id},
                ${item.productId},
                ${item.description},
                ${item.quantity},
                ${item.unitPrice},
                ${item.discount},
                ${item.tax},
                ${item.lineTotal}
              )
              RETURNING *
            `;

            insertedItems.push(
              itemResult[0]
            );
          }
        } catch (itemError) {
          await sql`
            DELETE FROM quotations
            WHERE id = ${quotation.id}
              AND organization_id = ${auth.organizationId}
          `;

          throw itemError;
        }

        return json(
          {
            quotation,
            items: insertedItems,
          },
          201
        );
      }

      // ============================================================
      // QUOTATIONS - PUT
      // ============================================================

      if (
        quotationIdMatch &&
        request.method === "PUT"
      ) {
        const permission = await requirePermission("quotations.update");

        if (permission.error) return permission.error;
        const { auth } = permission;

        const quotationId =
          quotationIdMatch[1];

        const body = await request.json();

        const existingResult = await sql`
          SELECT
            id,
            customer_id,
            person_id,
            quotation_number,
            quotation_date,
            expiry_date,
            status,
            currency,
            notes,
            terms
          FROM quotations
          WHERE id = ${quotationId}
            AND organization_id = ${auth.organizationId}
          LIMIT 1
        `;

        if (existingResult.length === 0) {
          return json(
            { error: "Quotation not found" },
            404
          );
        }

        const existing =
          existingResult[0];

        const quotationNumber = String(
          body.quotation_number ??
            existing.quotation_number
        ).trim();

        if (!quotationNumber) {
          return json(
            {
              error:
                "Quotation number is required",
            },
            400
          );
        }

        if (
          quotationNumber !==
          existing.quotation_number
        ) {
          const duplicate = await sql`
            SELECT id
            FROM quotations
            WHERE organization_id = ${auth.organizationId}
              AND quotation_number = ${quotationNumber}
              AND id <> ${quotationId}
            LIMIT 1
          `;

          if (duplicate.length > 0) {
            return json(
              {
                error:
                  "Quotation number already exists",
              },
              409
            );
          }
        }

        let personId =
          body.person_id !== undefined
            ? body.person_id || null
            : existing.person_id;

        let customerId =
          body.person_id !== undefined
            ? (
                personId
                  ? null
                  : existing.customer_id
              )
            : existing.customer_id;

        if (body.customer_id !== undefined) {
          customerId = body.customer_id || null;
          personId = null;
        }

        if (personId) {
          const personResult = await sql`
            SELECT id
            FROM people
            WHERE id = ${personId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (personResult.length === 0) {
            return json(
              {
                error:
                  "Person not found or does not belong to this organization",
              },
              400
            );
          }
        }

        if (
          body.customer_id !== undefined &&
          customerId
        ) {
          const customerResult = await sql`
            SELECT id
            FROM customers
            WHERE id = ${customerId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (
            customerResult.length === 0
          ) {
            return json(
              {
                error:
                  "Customer not found or does not belong to this organization",
              },
              400
            );
          }
        }

        const quotationDate =
          body.quotation_date ??
          existing.quotation_date;

        const expiryDate =
          body.expiry_date !== undefined
            ? body.expiry_date || null
            : existing.expiry_date;

        const status = String(
          body.status ??
            existing.status ??
            "draft"
        ).trim();

        const allowedStatuses = [
          "draft",
          "sent",
          "accepted",
          "rejected",
          "expired",
        ];

        if (
          !allowedStatuses.includes(status)
        ) {
          return json(
            {
              error:
                "Invalid quotation status",
            },
            400
          );
        }

        const currency =
          String(
            body.currency ??
              existing.currency ??
              "ZAR"
          ).trim() || "ZAR";

        const notes =
          body.notes !== undefined
            ? body.notes || null
            : existing.notes;

        const terms =
          body.terms !== undefined
            ? body.terms || null
            : existing.terms;

        let subtotal = Number(
          body.subtotal ?? 0
        );

        let discount = Number(
          body.discount ?? 0
        );

        let tax = Number(
          body.tax ?? 0
        );

        let totalAmount = Number(
          body.total_amount ?? 0
        );

        let calculatedItems = null;

        if (Array.isArray(body.items)) {
          if (body.items.length === 0) {
            return json(
              {
                error:
                  "At least one quotation item is required",
              },
              400
            );
          }

          calculatedItems = [];

          subtotal = 0;

          let itemDiscountTotal = 0;
          let itemTaxTotal = 0;

          for (
            let index = 0;
            index < body.items.length;
            index++
          ) {
            const item =
              body.items[index];

            const quantity = Number(
              item.quantity ?? 1
            );

            const unitPrice = Number(
              item.unit_price ?? 0
            );

            const itemDiscount =
              Number(
                item.discount ?? 0
              );

            const itemTax = Number(
              item.tax ?? 0
            );

            const description =
              String(
                item.description ||
                  item.product_name ||
                  ""
              ).trim();

            if (!description) {
              return json(
                {
                  error:
                    `Quotation item ${
                      index + 1
                    } requires a description`,
                },
                400
              );
            }

            if (
              !Number.isFinite(
                quantity
              ) ||
              quantity <= 0
            ) {
              return json(
                {
                  error:
                    `Quotation item ${
                      index + 1
                    } has an invalid quantity`,
                },
                400
              );
            }

            if (
              !Number.isFinite(
                unitPrice
              ) ||
              unitPrice < 0
            ) {
              return json(
                {
                  error:
                    `Quotation item ${
                      index + 1
                    } has an invalid unit price`,
                },
                400
              );
            }

            if (
              !Number.isFinite(
                itemDiscount
              ) ||
              itemDiscount < 0
            ) {
              return json(
                {
                  error:
                    `Quotation item ${
                      index + 1
                    } has an invalid discount`,
                },
                400
              );
            }

            if (
              !Number.isFinite(
                itemTax
              ) ||
              itemTax < 0
            ) {
              return json(
                {
                  error:
                    `Quotation item ${
                      index + 1
                    } has an invalid tax`,
                },
                400
              );
            }

            const productId =
              item.product_id || null;

            if (productId) {
              const productResult =
                await sql`
                  SELECT id
                  FROM products
                  WHERE id = ${productId}
                    AND organization_id = ${auth.organizationId}
                  LIMIT 1
                `;

              if (
                productResult.length === 0
              ) {
                return json(
                  {
                    error:
                      `Product for quotation item ${
                        index + 1
                      } was not found in this organization`,
                  },
                  400
                );
              }
            }

            const gross =
              quantity * unitPrice;

            const netBeforeTax =
              Math.max(
                0,
                gross - itemDiscount
              );

            const lineTotal =
              netBeforeTax + itemTax;

            subtotal += gross;
            itemDiscountTotal +=
              itemDiscount;
            itemTaxTotal += itemTax;

            calculatedItems.push({
              productId,
              description,
              quantity,
              unitPrice,
              discount:
                itemDiscount,
              tax: itemTax,
              lineTotal,
            });
          }

          const headerDiscount =
            Number(
              body.header_discount ?? 0
            );

          const headerTax =
            Number(
              body.header_tax ?? 0
            );

          if (
            !Number.isFinite(
              headerDiscount
            ) ||
            headerDiscount < 0
          ) {
            return json(
              {
                error:
                  "Invalid quotation header discount",
              },
              400
            );
          }

          if (
            !Number.isFinite(
              headerTax
            ) ||
            headerTax < 0
          ) {
            return json(
              {
                error:
                  "Invalid quotation header tax",
              },
              400
            );
          }

          discount =
            itemDiscountTotal +
            headerDiscount;

          tax =
            itemTaxTotal +
            headerTax;

          totalAmount = Math.max(
            0,
            subtotal -
              discount +
              tax
          );
        }

        if (
          !Number.isFinite(
            subtotal
          ) ||
          subtotal < 0
        ) {
          return json(
            {
              error:
                "Invalid quotation subtotal",
            },
            400
          );
        }

        if (
          !Number.isFinite(
            discount
          ) ||
          discount < 0
        ) {
          return json(
            {
              error:
                "Invalid quotation discount",
            },
            400
          );
        }

        if (
          !Number.isFinite(tax) ||
          tax < 0
        ) {
          return json(
            {
              error:
                "Invalid quotation tax",
            },
            400
          );
        }

        if (
          !Number.isFinite(
            totalAmount
          ) ||
          totalAmount < 0
        ) {
          return json(
            {
              error:
                "Invalid quotation total",
            },
            400
          );
        }

        const quotationResult =
          await sql`
            UPDATE quotations
            SET
              customer_id = ${customerId},
              person_id = ${personId},
              quotation_number = ${quotationNumber},
              quotation_date = ${quotationDate},
              expiry_date = ${expiryDate},
              status = ${status},
              subtotal = ${subtotal},
              discount = ${discount},
              tax = ${tax},
              total_amount = ${totalAmount},
              currency = ${currency},
              notes = ${notes},
              terms = ${terms},
              updated_at = NOW()

            WHERE id = ${quotationId}
              AND organization_id = ${auth.organizationId}

            RETURNING *
          `;

        if (
          quotationResult.length === 0
        ) {
          return json(
            {
              error:
                "Quotation not found",
            },
            404
          );
        }

        if (
          calculatedItems !== null
        ) {
          await sql`
            DELETE FROM quotation_items
            WHERE quotation_id = ${quotationId}
          `;

          for (
            const item of calculatedItems
          ) {
            await sql`
              INSERT INTO quotation_items (
                quotation_id,
                product_id,
                description,
                quantity,
                unit_price,
                discount,
                tax,
                line_total
              )
              VALUES (
                ${quotationId},
                ${item.productId},
                ${item.description},
                ${item.quantity},
                ${item.unitPrice},
                ${item.discount},
                ${item.tax},
                ${item.lineTotal}
              )
            `;
          }
        }

        const items = await sql`
          SELECT
            qi.id,
            qi.quotation_id,
            qi.product_id,
            p.name AS product_name,
            qi.description,
            qi.quantity,
            qi.unit_price,
            qi.discount,
            qi.tax,
            qi.line_total,
            qi.created_at
          FROM quotation_items qi
          LEFT JOIN products p
            ON p.id = qi.product_id
          WHERE qi.quotation_id = ${quotationId}
          ORDER BY qi.created_at ASC
        `;

        return json({
          quotation:
            quotationResult[0],
          items,
        });
      }

      // ============================================================
      // QUOTATIONS - DELETE
      // ============================================================

      if (
        quotationIdMatch &&
        request.method === "DELETE"
      ) {
        const permission = await requirePermission("quotations.delete");

        if (permission.error) return permission.error;
        const { auth } = permission;

        const quotationId =
          quotationIdMatch[1];

        const result = await sql`
          DELETE FROM quotations
          WHERE id = ${quotationId}
            AND organization_id = ${auth.organizationId}
          RETURNING id
        `;

        if (result.length === 0) {
          return json(
            {
              error:
                "Quotation not found",
            },
            404
          );
        }

        return json({
          success: true,
          id: result[0].id,
        });
      }

      const quotationStatusMatch =
        path.match(
          /^\/api\/quotations\/([^/]+)\/status$/
        );

      // ============================================================
      // QUOTATIONS - PATCH STATUS
      // ============================================================

      if (
        quotationStatusMatch &&
        request.method === "PATCH"
      ) {
        const permission = await requirePermission("quotations.status.update");

        if (permission.error) return permission.error;
        const { auth } = permission;

        const quotationId =
          quotationStatusMatch[1];

        const body =
          await request.json();

        const status = String(
          body.status || ""
        ).trim();

        const allowedStatuses = [
          "draft",
          "sent",
          "accepted",
          "rejected",
          "expired",
        ];

        if (!status) {
          return json(
            {
              error:
                "Status is required",
            },
            400
          );
        }

        if (
          !allowedStatuses.includes(
            status
          )
        ) {
          return json(
            {
              error:
                "Invalid quotation status",
            },
            400
          );
        }

        const result = await sql`
          UPDATE quotations
          SET
            status = ${status},
            updated_at = NOW()
          WHERE id = ${quotationId}
            AND organization_id = ${auth.organizationId}
          RETURNING *
        `;

        if (result.length === 0) {
          return json(
            {
              error:
                "Quotation not found",
            },
            404
          );
        }

        return json({
          quotation: result[0],
        });
      }

      // ============================================================
      // INVOICES - GET
      // ============================================================

      if (
        path === "/api/invoices" &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("invoices.view");

        if (permission.error) return permission.error;
        const { auth } = permission;

        const rows = await sql`
          SELECT
            i.id,
            i.organization_id,
            i.customer_id,
            i.person_id,
            COALESCE(
              NULLIF(
                BTRIM(
                  CASE
                    WHEN p.entity_kind = 'Organization'
                      THEN p.organization_name
                    ELSE CONCAT_WS(' ', p.first_name, p.last_name)
                  END
                ),
                ''
              ),
              c.name
            ) AS customer_name,
            COALESCE(p.email, c.email) AS customer_email,
            i.invoice_number,
            i.invoice_date,
            i.due_date,
            i.status,
            i.subtotal,
            i.discount,
            i.tax,
            i.total_amount,
            i.amount_paid,
            i.balance_due,
            i.currency,
            i.notes,
            i.terms,
            i.created_at,
            i.updated_at,
            COUNT(ii.id)::int AS item_count

          FROM invoices i

          LEFT JOIN people p
            ON p.id = i.person_id
            AND p.organization_id = i.organization_id

          LEFT JOIN customers c
            ON c.id = i.customer_id
            AND c.organization_id = i.organization_id

          LEFT JOIN invoice_items ii
            ON ii.invoice_id = i.id

          WHERE i.organization_id = ${auth.organizationId}

          GROUP BY
            i.id,
            i.organization_id,
            i.customer_id,
            i.person_id,
            p.entity_kind,
            p.organization_name,
            p.first_name,
            p.last_name,
            p.email,
            c.name,
            c.email,
            i.invoice_number,
            i.invoice_date,
            i.due_date,
            i.status,
            i.subtotal,
            i.discount,
            i.tax,
            i.total_amount,
            i.amount_paid,
            i.balance_due,
            i.currency,
            i.notes,
            i.terms,
            i.created_at,
            i.updated_at

          ORDER BY i.created_at DESC
        `;

        return json({
          invoices: rows,
        });
      }

      const invoiceIdMatch = path.match(
        /^\/api\/invoices\/([^/]+)$/
      );

      // ============================================================
      // INVOICES - GET ONE
      // ============================================================

      if (
        invoiceIdMatch &&
        request.method === "GET"
      ) {
        const permission = await requirePermission("invoices.view");

        if (permission.error) return permission.error;
        const { auth } = permission;

        const invoiceId =
          invoiceIdMatch[1];

        const invoiceResult =
          await sql`
            SELECT
              i.id,
              i.organization_id,
              i.customer_id,
              i.person_id,
              COALESCE(
                NULLIF(
                  BTRIM(
                    CASE
                      WHEN p.entity_kind = 'Organization'
                        THEN p.organization_name
                      ELSE CONCAT_WS(' ', p.first_name, p.last_name)
                    END
                  ),
                  ''
                ),
                c.name
              ) AS customer_name,
              COALESCE(p.email, c.email) AS customer_email,
              COALESCE(p.phone, c.phone) AS customer_phone,
              i.invoice_number,
              i.invoice_date,
              i.due_date,
              i.status,
              i.subtotal,
              i.discount,
              i.tax,
              i.total_amount,
              i.amount_paid,
              i.balance_due,
              i.currency,
              i.notes,
              i.terms,
              i.created_at,
              i.updated_at

            FROM invoices i

            LEFT JOIN people p
              ON p.id = i.person_id
              AND p.organization_id = i.organization_id

            LEFT JOIN customers c
              ON c.id = i.customer_id
            AND c.organization_id = i.organization_id

            WHERE i.id = ${invoiceId}
              AND i.organization_id = ${auth.organizationId}

            LIMIT 1
          `;

        if (invoiceResult.length === 0) {
          return json(
            { error: "Invoice not found" },
            404
          );
        }

        const items = await sql`
          SELECT
            ii.id,
            ii.invoice_id,
            ii.product_id,
            p.name AS product_name,
            ii.description,
            ii.quantity,
            ii.unit_price,
            ii.discount,
            ii.tax,
            ii.line_total,
            ii.created_at

          FROM invoice_items ii

          LEFT JOIN products p
            ON p.id = ii.product_id
            AND p.organization_id = ${auth.organizationId}

          WHERE ii.invoice_id = ${invoiceId}

          ORDER BY ii.created_at ASC
        `;

                const payments = await sql`
          SELECT
            ip.id,
            ip.invoice_id,
            ip.amount,
            ip.currency,
            ip.payment_date,
            ip.payment_method AS method,
            ip.reference,
            ip.recorded_by_user_id,
            ip.created_at,
            (ipr.id IS NOT NULL) AS is_reversed,
            ipr.reason AS reversal_reason,
            ipr.reversed_by_user_id,
            ipr.reversed_at
          FROM invoice_payments ip
          LEFT JOIN invoice_payment_reversals ipr
            ON ipr.payment_id = ip.id
            AND ipr.organization_id = ip.organization_id
          WHERE ip.invoice_id = ${invoiceId}
            AND ip.organization_id = ${auth.organizationId}
          ORDER BY ip.payment_date ASC, ip.created_at ASC
        `;

        return json({
          invoice:
            invoiceResult[0],
          items,
          payments,
        });
      }

      // ============================================================
      // INVOICES - POST
      // ============================================================

      if (
        path === "/api/invoices" &&
        request.method === "POST"
      ) {
        const permission = await requirePermission("invoices.create");

        if (permission.error) return permission.error;
        const { auth } = permission;

        const body = await request.json();

        if (
          Object.prototype.hasOwnProperty.call(
            body,
            "amount_paid"
          )
        ) {
          return json(
            {
              error:
                "Payments must be recorded through the invoice payment workflow",
            },
            400
          );
        }

        const invoiceNumber = String(
          body.invoice_number || ""
        ).trim();

        if (!invoiceNumber) {
          return json(
            {
              error:
                "Invoice number is required",
            },
            400
          );
        }

        const personId =
          body.person_id || null;

        const customerId =
          personId
            ? null
            : body.customer_id || null;

        if (personId) {
          const personResult = await sql`
            SELECT id
            FROM people
            WHERE id = ${personId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (personResult.length === 0) {
            return json(
              {
                error:
                  "Person not found or does not belong to this organization",
              },
              400
            );
          }
        }

        if (customerId) {
          const customerResult = await sql`
            SELECT id
            FROM customers
            WHERE id = ${customerId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (customerResult.length === 0) {
            return json(
              {
                error:
                  "Customer not found or does not belong to this organization",
              },
              400
            );
          }
        }

        const existingInvoice = await sql`
          SELECT id
          FROM invoices
          WHERE organization_id = ${auth.organizationId}
            AND invoice_number = ${invoiceNumber}
          LIMIT 1
        `;

        if (
          existingInvoice.length > 0
        ) {
          return json(
            {
              error:
                "Invoice number already exists",
            },
            409
          );
        }

        const invoiceDate =
          body.invoice_date ||
          new Date().toISOString().slice(0, 10);

        const dueDate =
          body.due_date || null;

        const status = String(
          body.status || "draft"
        ).trim();

        if (status === "paid") {
          return json(
            {
              error:
                "An invoice can only become paid after its payments settle the outstanding balance",
            },
            400
          );
        }

        const allowedStatuses = [
          "draft",
          "sent",
          "paid",
          "overdue",
          "cancelled",
        ];

        if (
          !allowedStatuses.includes(status)
        ) {
          return json(
            {
              error:
                "Invalid invoice status",
            },
            400
          );
        }

        const items = Array.isArray(
          body.items
        )
          ? body.items
          : [];

        if (items.length === 0) {
          return json(
            {
              error:
                "At least one invoice item is required",
            },
            400
          );
        }

        const calculatedItems = [];

        let subtotal = 0;
        let itemDiscountTotal = 0;
        let itemTaxTotal = 0;

        for (
          let index = 0;
          index < items.length;
          index++
        ) {
          const item = items[index];

          const quantity = Number(
            item.quantity ?? 1
          );

          const unitPrice = Number(
            item.unit_price ?? 0
          );

          const itemDiscount =
            Number(
              item.discount ?? 0
            );

          const itemTax = Number(
            item.tax ?? 0
          );

          const description =
            String(
              item.description ||
                item.product_name ||
                ""
            ).trim();

          if (!description) {
            return json(
              {
                error:
                  `Invoice item ${
                    index + 1
                  } requires a description`,
              },
              400
            );
          }

          if (
            !Number.isFinite(
              quantity
            ) ||
            quantity <= 0
          ) {
            return json(
              {
                error:
                  `Invoice item ${
                    index + 1
                  } has an invalid quantity`,
              },
              400
            );
          }

          if (
            !Number.isFinite(
              unitPrice
            ) ||
            unitPrice < 0
          ) {
            return json(
              {
                error:
                  `Invoice item ${
                    index + 1
                  } has an invalid unit price`,
              },
              400
            );
          }

          if (
            !Number.isFinite(
              itemDiscount
            ) ||
            itemDiscount < 0
          ) {
            return json(
              {
                error:
                  `Invoice item ${
                    index + 1
                  } has an invalid discount`,
              },
              400
            );
          }

          if (
            !Number.isFinite(
              itemTax
            ) ||
            itemTax < 0
          ) {
            return json(
              {
                error:
                  `Invoice item ${
                    index + 1
                  } has an invalid tax`,
              },
              400
            );
          }

          const productId =
            item.product_id || null;

          if (productId) {
            const productResult =
              await sql`
                SELECT
                  id,
                  name,
                  price,
                  currency
                FROM products
                WHERE id = ${productId}
                  AND organization_id = ${auth.organizationId}
                LIMIT 1
              `;

            if (
              productResult.length === 0
            ) {
              return json(
                {
                  error:
                    `Product for invoice item ${
                      index + 1
                    } was not found in this organization`,
                },
                400
              );
            }
          }

          const gross =
            quantity * unitPrice;

          const netBeforeTax =
            Math.max(
              0,
              gross - itemDiscount
            );

          const lineTotal =
            netBeforeTax + itemTax;

          subtotal += gross;
          itemDiscountTotal +=
            itemDiscount;
          itemTaxTotal += itemTax;

          calculatedItems.push({
            productId,
            description,
            quantity,
            unitPrice,
            discount:
              itemDiscount,
            tax: itemTax,
            lineTotal,
          });
        }

        const headerDiscount =
          Number(
            body.discount ?? 0
          );

        const headerTax =
          Number(
            body.tax ?? 0
          );

        if (
          !Number.isFinite(
            headerDiscount
          ) ||
          headerDiscount < 0
        ) {
          return json(
            {
              error:
                "Invalid invoice discount",
            },
            400
          );
        }

        if (
          !Number.isFinite(
            headerTax
          ) ||
          headerTax < 0
        ) {
          return json(
            {
              error:
                "Invalid invoice tax",
            },
            400
          );
        }

        const totalDiscount =
          itemDiscountTotal +
          headerDiscount;

        const totalTax =
          itemTaxTotal +
          headerTax;

        const totalAmount =
          Math.max(
            0,
            subtotal -
              totalDiscount +
              totalTax
          );

        const amountPaid = 0;

        if (
          !Number.isFinite(amountPaid) ||
          amountPaid < 0
        ) {
          return json(
            {
              error:
                "Invalid amount paid",
            },
            400
          );
        }

        const balanceDue =
          Math.max(
            0,
            totalAmount -
              amountPaid
          );

        let currency = String(
          body.currency || ""
        ).trim();

        if (!currency) {
          const organizationResult =
            await sql`
              SELECT currency
              FROM organizations
              WHERE id = ${auth.organizationId}
              LIMIT 1
            `;

          currency =
            organizationResult[0]
              ?.currency || "ZAR";
        }

        const notes =
          body.notes || null;

        const terms =
          body.terms || null;

        const itemsJson = JSON.stringify(
          calculatedItems
        );

        const invoiceResult = await sql`
          WITH submitted_items AS MATERIALIZED (
            SELECT *
            FROM jsonb_to_recordset(${itemsJson}::jsonb) AS item(
              product_id uuid,
              description text,
              quantity numeric,
              unit_price numeric,
              discount numeric,
              tax numeric,
              line_total numeric
            )
          ),
          invalid_products AS MATERIALIZED (
            SELECT s.product_id
            FROM submitted_items s
            WHERE s.product_id IS NOT NULL
              AND NOT EXISTS (
                SELECT 1
                FROM products p
                WHERE p.id = s.product_id
                  AND p.organization_id = ${auth.organizationId}
              )
          ),
          invalid_customer AS MATERIALIZED (
            SELECT 1 AS invalid
            WHERE ${customerId}::uuid IS NOT NULL
              AND NOT EXISTS (
                SELECT 1
                FROM customers c
                WHERE c.id = ${customerId}
                  AND c.organization_id = ${auth.organizationId}
              )
          ),
          invalid_person AS MATERIALIZED (
            SELECT 1 AS invalid
            WHERE ${personId}::uuid IS NOT NULL
              AND NOT EXISTS (
                SELECT 1
                FROM people p
                WHERE p.id = ${personId}
                  AND p.organization_id = ${auth.organizationId}
              )
          ),
          inserted_invoice AS (
            INSERT INTO invoices (
              organization_id,
              customer_id,
              person_id,
              invoice_number,
              invoice_date,
              due_date,
              status,
              subtotal,
              discount,
              tax,
              total_amount,
              amount_paid,
              balance_due,
              currency,
              notes,
              terms
            )
            SELECT
              ${auth.organizationId},
              ${customerId},
              ${personId},
              ${invoiceNumber},
              ${invoiceDate},
              ${dueDate},
              ${status},
              ${subtotal},
              ${totalDiscount},
              ${totalTax},
              ${totalAmount},
              ${amountPaid},
              ${balanceDue},
              ${currency},
              ${notes},
              ${terms}
            WHERE NOT EXISTS (
              SELECT 1 FROM invalid_products
            )
              AND NOT EXISTS (
                SELECT 1 FROM invalid_customer
              )
              AND NOT EXISTS (
                SELECT 1 FROM invalid_person
              )
            RETURNING *
          ),
          inserted_items AS (
            INSERT INTO invoice_items (
              invoice_id,
              product_id,
              description,
              quantity,
              unit_price,
              discount,
              tax,
              line_total
            )
            SELECT
              i.id,
              s.product_id,
              s.description,
              s.quantity,
              s.unit_price,
              s.discount,
              s.tax,
              s.line_total
            FROM inserted_invoice i
            CROSS JOIN submitted_items s
            RETURNING *
          )
          SELECT
            (
              SELECT row_to_json(i)
              FROM inserted_invoice i
            ) AS invoice,
            COALESCE(
              (
                SELECT json_agg(row_to_json(ii))
                FROM inserted_items ii
              ),
              '[]'::json
            ) AS items,
            EXISTS (
              SELECT 1 FROM invalid_products
            ) AS invalid_product,
            EXISTS (
              SELECT 1 FROM invalid_customer
            ) AS invalid_customer,
            EXISTS (
              SELECT 1 FROM invalid_person
            ) AS invalid_person
        `;

        const creationResult = invoiceResult[0];

        if (creationResult?.invalid_product) {
          return json(
            {
              error:
                "One or more invoice products were not found in this organization",
            },
            400
          );
        }

        if (creationResult?.invalid_customer) {
          return json(
            {
              error:
                "Customer not found or does not belong to this organization",
            },
            400
          );
        }

        if (creationResult?.invalid_person) {
          return json(
            {
              error:
                "Person not found or does not belong to this organization",
            },
            400
          );
        }

        if (!creationResult?.invoice) {
          return json(
            {
              error:
                "Invoice could not be created. Check the invoice number and try again.",
            },
            409
          );
        }

        return json(
          {
            invoice: creationResult.invoice,
            items: creationResult.items || [],
          },
          201
        );
      }

      // ============================================================
      // INVOICES - PUT
      // ============================================================

      if (
        invoiceIdMatch &&
        request.method === "PUT"
      ) {
        const permission = await requirePermission("invoices.update");

        if (permission.error) return permission.error;
        const { auth } = permission;

        const invoiceId =
          invoiceIdMatch[1];

        const body = await request.json();

        if (
          Object.prototype.hasOwnProperty.call(
            body,
            "amount_paid"
          )
        ) {
          return json(
            {
              error:
                "Payments must be recorded through the invoice payment workflow",
            },
            400
          );
        }

        const existingResult =
          await sql`
            SELECT
              id,
              customer_id,
              person_id,
              invoice_number,
              invoice_date,
              due_date,
              status,
              currency,
              notes,
              terms,
              amount_paid,
              subtotal,
              discount,
              tax,
              total_amount
            FROM invoices
            WHERE id = ${invoiceId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

        if (
          existingResult.length === 0
        ) {
          return json(
            { error: "Invoice not found" },
            404
          );
        }

        const existing =
          existingResult[0];

        const invoiceNumber =
          String(
            body.invoice_number ??
              existing.invoice_number
          ).trim();

        if (!invoiceNumber) {
          return json(
            {
              error:
                "Invoice number is required",
            },
            400
          );
        }

        if (
          invoiceNumber !==
          existing.invoice_number
        ) {
          const duplicate =
            await sql`
              SELECT id
              FROM invoices
              WHERE organization_id = ${auth.organizationId}
                AND invoice_number = ${invoiceNumber}
                AND id <> ${invoiceId}
              LIMIT 1
            `;

          if (duplicate.length > 0) {
            return json(
              {
                error:
                  "Invoice number already exists",
              },
              409
            );
          }
        }

        const personId =
          body.person_id !== undefined
            ? body.person_id || null
            : existing.person_id;

        const customerId =
          personId
            ? null
            : body.customer_id !== undefined
              ? body.customer_id || null
              : existing.customer_id;

        if (
          body.person_id !== undefined &&
          personId
        ) {
          const personResult =
            await sql`
              SELECT id
              FROM people
              WHERE id = ${personId}
                AND organization_id = ${auth.organizationId}
              LIMIT 1
            `;

          if (personResult.length === 0) {
            return json(
              {
                error:
                  "Person not found or does not belong to this organization",
              },
              400
            );
          }
        }

        if (
          body.customer_id !== undefined &&
          customerId
        ) {
          const customerResult =
            await sql`
              SELECT id
              FROM customers
              WHERE id = ${customerId}
                AND organization_id = ${auth.organizationId}
              LIMIT 1
            `;

          if (customerResult.length === 0) {
            return json(
              {
                error:
                  "Customer not found or does not belong to this organization",
              },
              400
            );
          }
        }

        const invoiceDate =
          body.invoice_date ??
          existing.invoice_date;

        const dueDate =
          body.due_date !== undefined
            ? body.due_date || null
            : existing.due_date;

        const status = String(
          body.status ??
            existing.status ??
            "draft"
        ).trim();

        if (
          status === "paid" &&
          existing.status !== "paid"
        ) {
          return json(
            {
              error:
                "An invoice can only become paid after its payments settle the outstanding balance",
            },
            400
          );
        }

        const allowedStatuses = [
          "draft",
          "sent",
          "paid",
          "overdue",
          "cancelled",
        ];

        if (
          !allowedStatuses.includes(
            status
          )
        ) {
          return json(
            {
              error:
                "Invalid invoice status",
            },
            400
          );
        }

        const currency =
          String(
            body.currency ??
              existing.currency ??
              "ZAR"
          ).trim() || "ZAR";

        const notes =
          body.notes !== undefined
            ? body.notes || null
            : existing.notes;

        const terms =
          body.terms !== undefined
            ? body.terms || null
            : existing.terms;

        let subtotal = Number(
          body.subtotal ?? existing.subtotal ?? 0
        );

        let discount = Number(
          body.discount ?? existing.discount ?? 0
        );

        let tax = Number(
          body.tax ?? existing.tax ?? 0
        );

        let totalAmount = Number(
          body.total_amount ?? existing.total_amount ?? 0
        );

        let calculatedItems = null;

        if (Array.isArray(body.items)) {
          if (body.items.length === 0) {
            return json(
              {
                error:
                  "At least one invoice item is required",
              },
              400
            );
          }

          calculatedItems = [];

          subtotal = 0;

          let itemDiscountTotal = 0;
          let itemTaxTotal = 0;

          for (
            let index = 0;
            index < body.items.length;
            index++
          ) {
            const item =
              body.items[index];

            const quantity =
              Number(
                item.quantity ?? 1
              );

            const unitPrice =
              Number(
                item.unit_price ?? 0
              );

            const itemDiscount =
              Number(
                item.discount ?? 0
              );

            const itemTax =
              Number(
                item.tax ?? 0
              );

            const description =
              String(
                item.description ||
                  item.product_name ||
                  ""
              ).trim();

            if (!description) {
              return json(
                {
                  error:
                    `Invoice item ${
                      index + 1
                    } requires a description`,
                },
                400
              );
            }

            if (
              !Number.isFinite(
                quantity
              ) ||
              quantity <= 0
            ) {
              return json(
                {
                  error:
                    `Invoice item ${
                      index + 1
                    } has an invalid quantity`,
                },
                400
              );
            }

            if (
              !Number.isFinite(
                unitPrice
              ) ||
              unitPrice < 0
            ) {
              return json(
                {
                  error:
                    `Invoice item ${
                      index + 1
                    } has an invalid unit price`,
                },
                400
              );
            }

            if (
              !Number.isFinite(
                itemDiscount
              ) ||
              itemDiscount < 0
            ) {
              return json(
                {
                  error:
                    `Invoice item ${
                      index + 1
                    } has an invalid discount`,
                },
                400
              );
            }

            if (
              !Number.isFinite(
                itemTax
              ) ||
              itemTax < 0
            ) {
              return json(
                {
                  error:
                    `Invoice item ${
                      index + 1
                    } has an invalid tax`,
                },
                400
              );
            }

            const productId =
              item.product_id || null;

            if (productId) {
              const productResult =
                await sql`
                  SELECT id
                  FROM products
                  WHERE id = ${productId}
                    AND organization_id = ${auth.organizationId}
                  LIMIT 1
                `;

              if (
                productResult.length === 0
              ) {
                return json(
                  {
                    error:
                      `Product for invoice item ${
                        index + 1
                      } was not found in this organization`,
                  },
                  400
                );
              }
            }

            const gross =
              quantity * unitPrice;

            const netBeforeTax =
              Math.max(
                0,
                gross - itemDiscount
              );

            const lineTotal =
              netBeforeTax + itemTax;

            subtotal += gross;

            itemDiscountTotal +=
              itemDiscount;

            itemTaxTotal += itemTax;

            calculatedItems.push({
              productId,
              description,
              quantity,
              unitPrice,
              discount:
                itemDiscount,
              tax: itemTax,
              lineTotal,
            });
          }

          const headerDiscount =
            Number(
              body.header_discount ?? 0
            );

          const headerTax =
            Number(
              body.header_tax ?? 0
            );

          if (
            !Number.isFinite(
              headerDiscount
            ) ||
            headerDiscount < 0
          ) {
            return json(
              {
                error:
                  "Invalid invoice header discount",
              },
              400
            );
          }

          if (
            !Number.isFinite(
              headerTax
            ) ||
            headerTax < 0
          ) {
            return json(
              {
                error:
                  "Invalid invoice header tax",
              },
              400
            );
          }

          discount =
            itemDiscountTotal +
            headerDiscount;

          tax =
            itemTaxTotal +
            headerTax;

          totalAmount =
            Math.max(
              0,
              subtotal -
                discount +
                tax
            );
        }

        if (
          !Number.isFinite(
            subtotal
          ) ||
          subtotal < 0
        ) {
          return json(
            {
              error:
                "Invalid invoice subtotal",
            },
            400
          );
        }

        if (
          !Number.isFinite(
            discount
          ) ||
          discount < 0
        ) {
          return json(
            {
              error:
                "Invalid invoice discount",
            },
            400
          );
        }

        if (
          !Number.isFinite(tax) ||
          tax < 0
        ) {
          return json(
            {
              error:
                "Invalid invoice tax",
            },
            400
          );
        }

        if (
          !Number.isFinite(
            totalAmount
          ) ||
          totalAmount < 0
        ) {
          return json(
            {
              error:
                "Invalid invoice total",
            },
            400
          );
        }

        const replaceItems =
          calculatedItems !== null;

        const itemsJson =
          JSON.stringify(
            calculatedItems ?? []
          );

        const lockInvoice = sql`
          SELECT id
          FROM invoices
          WHERE id = ${invoiceId}
            AND organization_id = ${auth.organizationId}
          FOR UPDATE
        `;

        const updateInvoice = sql`
          WITH current_invoice AS (
            SELECT
              i.id,
              i.organization_id,
              COALESCE(
                i.opening_amount_paid,
                i.amount_paid,
                0
              ) AS opening_amount_paid,

              COALESCE(
                (
                  SELECT SUM(p.amount)
                  FROM invoice_payments p
                  WHERE p.invoice_id = i.id
                    AND p.organization_id = i.organization_id
                    AND NOT EXISTS (
                      SELECT 1
                      FROM invoice_payment_reversals r
                      WHERE r.payment_id = p.id
                        AND r.organization_id = p.organization_id
                    )
                ),
                0
              ) AS ledger_amount_paid,

              EXISTS (
                SELECT 1
                FROM invoice_payments p
                WHERE p.invoice_id = i.id
                  AND p.organization_id = i.organization_id
              ) AS has_payment_history

            FROM invoices i
            WHERE i.id = ${invoiceId}
              AND i.organization_id = ${auth.organizationId}
          ),

          payment_state AS (
            SELECT
              ci.*,
              (
                ci.opening_amount_paid +
                ci.ledger_amount_paid
              ) AS authoritative_amount_paid
            FROM current_invoice ci
          ),

          submitted_items AS (
            SELECT *
            FROM jsonb_to_recordset(
              ${itemsJson}::jsonb
            ) AS x(
              product_id uuid,
              description text,
              quantity numeric,
              unit_price numeric,
              discount numeric,
              tax numeric,
              line_total numeric
            )
          ),

          validation AS (
            SELECT
              ps.*,

              (
                ${totalAmount} <
                ps.authoritative_amount_paid
              ) AS total_below_paid,

              (
                ${status} = 'paid'
                AND ${totalAmount} <>
                    ps.authoritative_amount_paid
              ) AS paid_status_unsettled,

              (
                (ps.has_payment_history OR ps.opening_amount_paid > 0)
                AND ${currency} <> (
                  SELECT i.currency
                  FROM invoices i
                  WHERE i.id = ps.id
                    AND i.organization_id = ps.organization_id
                )
              ) AS currency_locked,

              (
                ${customerId}::uuid IS NOT NULL
                AND NOT EXISTS (
                  SELECT 1
                  FROM customers c
                  WHERE c.id = ${customerId}
                    AND c.organization_id = ${auth.organizationId}
                )
              ) AS invalid_customer,

              (
                ${personId}::uuid IS NOT NULL
                AND NOT EXISTS (
                  SELECT 1
                  FROM people p
                  WHERE p.id = ${personId}
                    AND p.organization_id = ${auth.organizationId}
                )
              ) AS invalid_person,

              (
                ${replaceItems}
                AND EXISTS (
                  SELECT 1
                  FROM submitted_items si
                  WHERE si.product_id IS NOT NULL
                    AND NOT EXISTS (
                      SELECT 1
                      FROM products p
                      WHERE p.id = si.product_id
                        AND p.organization_id = ${auth.organizationId}
                    )
                )
              ) AS invalid_products

            FROM payment_state ps
          ),

          updated_invoice AS (
            UPDATE invoices i
            SET
              customer_id = ${customerId},
              person_id = ${personId},
              invoice_number = ${invoiceNumber},
              invoice_date = ${invoiceDate},
              due_date = ${dueDate},
              status = ${status},
              subtotal = ${subtotal},
              discount = ${discount},
              tax = ${tax},
              total_amount = ${totalAmount},
              amount_paid = v.authoritative_amount_paid,
              balance_due = GREATEST(
                0,
                ${totalAmount} - v.authoritative_amount_paid
              ),
              currency = ${currency},
              notes = ${notes},
              terms = ${terms},
              updated_at = NOW()

            FROM validation v

            WHERE i.id = v.id
              AND i.organization_id = v.organization_id
              AND NOT v.total_below_paid
              AND NOT v.paid_status_unsettled
              AND NOT v.currency_locked
              AND NOT v.invalid_customer
              AND NOT v.invalid_person
              AND NOT v.invalid_products

            RETURNING i.*
          ),

          deleted_items AS (
            DELETE FROM invoice_items ii
            WHERE ii.invoice_id = ${invoiceId}
              AND ${replaceItems}
              AND EXISTS (
                SELECT 1
                FROM updated_invoice
              )
            RETURNING ii.id
          ),

          deleted_summary AS (
            SELECT COUNT(*) AS deleted_count
            FROM deleted_items
          ),

          inserted_items AS (
            INSERT INTO invoice_items (
              invoice_id,
              product_id,
              description,
              quantity,
              unit_price,
              discount,
              tax,
              line_total
            )
            SELECT
              ${invoiceId},
              si.product_id,
              si.description,
              si.quantity,
              si.unit_price,
              si.discount,
              si.tax,
              si.line_total

            FROM submitted_items si
            CROSS JOIN deleted_summary

            WHERE ${replaceItems}
              AND EXISTS (
                SELECT 1
                FROM updated_invoice
              )

            RETURNING
              id,
              invoice_id,
              product_id,
              description,
              quantity,
              unit_price,
              discount,
              tax,
              line_total,
              created_at
          ),

          result_items AS (
            SELECT
              ii.id,
              ii.invoice_id,
              ii.product_id,
              ii.description,
              ii.quantity,
              ii.unit_price,
              ii.discount,
              ii.tax,
              ii.line_total,
              ii.created_at

            FROM inserted_items ii

            UNION ALL

            SELECT
              ii.id,
              ii.invoice_id,
              ii.product_id,
              ii.description,
              ii.quantity,
              ii.unit_price,
              ii.discount,
              ii.tax,
              ii.line_total,
              ii.created_at

            FROM invoice_items ii

            WHERE ii.invoice_id = ${invoiceId}
              AND NOT ${replaceItems}
          )

          SELECT
            (ci.id IS NOT NULL) AS invoice_exists,

            COALESCE(v.total_below_paid, false)
              AS total_below_paid,

            COALESCE(v.paid_status_unsettled, false)
              AS paid_status_unsettled,

            COALESCE(v.currency_locked, false)
              AS currency_locked,

            COALESCE(v.invalid_customer, false)
              AS invalid_customer,

            COALESCE(v.invalid_person, false)
              AS invalid_person,

            COALESCE(v.invalid_products, false)
              AS invalid_products,

            CASE
              WHEN ui.id IS NULL THEN NULL
              ELSE to_jsonb(ui)
            END AS invoice,

            COALESCE(
              (
                SELECT json_agg(
                  json_build_object(
                    'id', ri.id,
                    'invoice_id', ri.invoice_id,
                    'product_id', ri.product_id,
                    'product_name', p.name,
                    'description', ri.description,
                    'quantity', ri.quantity,
                    'unit_price', ri.unit_price,
                    'discount', ri.discount,
                    'tax', ri.tax,
                    'line_total', ri.line_total,
                    'created_at', ri.created_at
                  )
                  ORDER BY ri.created_at ASC
                )
                FROM result_items ri
                LEFT JOIN products p
                  ON p.id = ri.product_id
                  AND p.organization_id = ${auth.organizationId}
              ),
              '[]'::json
            ) AS items

          FROM (SELECT 1) seed
          LEFT JOIN current_invoice ci ON true
          LEFT JOIN validation v ON v.id = ci.id
          LEFT JOIN updated_invoice ui ON ui.id = ci.id
        `;

        const transactionResults =
          await sql.transaction([
            lockInvoice,
            updateInvoice,
          ]);

        const updateRows =
          transactionResults[1];

        if (
          !updateRows ||
          updateRows.length === 0
        ) {
          return json(
            {
              error:
                "Invoice update could not be completed",
            },
            409
          );
        }

        const result = updateRows[0];

        if (!result.invoice_exists) {
          return json(
            { error: "Invoice not found" },
            404
          );
        }

        if (result.invalid_customer) {
          return json(
            { error: "Customer not found or does not belong to this organization" },
            400
          );
        }

        if (result.invalid_person) {
          return json(
            { error: "Person not found or does not belong to this organization" },
            400
          );
        }

        if (result.invalid_products) {
          return json(
            { error: "One or more invoice products are invalid for this organization" },
            400
          );
        }

        if (result.currency_locked) {
          return json(
            { error: "Invoice currency cannot be changed after payment history exists" },
            409
          );
        }

        if (result.total_below_paid) {
          return json(
            { error: "Invoice total cannot be reduced below the amount already paid" },
            409
          );
        }

        if (result.paid_status_unsettled) {
          return json(
            { error: "A paid invoice must be fully settled" },
            409
          );
        }

        if (!result.invoice) {
          return json(
            { error: "Invoice update failed" },
            409
          );
        }

        return json({
          invoice: result.invoice,
          items: result.items || [],
        });
      }

      // ============================================================
      // INVOICE PAYMENT LEDGER - RECORD PAYMENT
const paymentRouteMatch = path.match(/^\/api\/invoices\/([^/]+)\/payments$/);
if (
  request.method === "POST" &&
  paymentRouteMatch
) {
  const permission = await requirePermission("invoices.payment.record");
  if (permission.error) return permission.error;

  const { auth } = permission;
  const invoiceId = paymentRouteMatch[1];
  const body = await request.json();

  const amountText = String(body.amount ?? "").trim();
  const paymentDate = String(body.payment_date ?? "").trim();
  const method = String(body.method ?? "").trim();
  const currency = String(body.currency ?? "").trim().toUpperCase();
  const reference = String(body.reference ?? "").trim() || null;

  if (!/^\d{1,12}(?:\.\d{1,2})?$/.test(amountText)) {
    return json({ error: "Payment amount must be a positive amount with no more than two decimal places" }, 400);
  }

  const amount = Number(amountText);

  if (!Number.isFinite(amount) || amount <= 0) {
    return json({ error: "Payment amount must be greater than zero" }, 400);
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(paymentDate) ||
      Number.isNaN(Date.parse(`${paymentDate}T00:00:00Z`)) ||
      new Date(`${paymentDate}T00:00:00Z`).toISOString().slice(0, 10) !== paymentDate) {
    return json({ error: "A valid payment date is required" }, 400);
  }

  if (!method || method.length > 100) {
    return json({ error: "A payment method of no more than 100 characters is required" }, 400);
  }

  if (!currency || currency.length > 10) {
    return json({ error: "A valid payment currency is required" }, 400);
  }

  if (reference && reference.length > 500) {
    return json({ error: "Payment reference cannot exceed 500 characters" }, 400);
  }

  const paymentResults = await sql.transaction([
    sql`
      SELECT id
      FROM invoices
      WHERE id = ${invoiceId}
        AND organization_id = ${auth.organizationId}
      FOR UPDATE
    `,
    sql`
    WITH locked_invoice AS MATERIALIZED (
      SELECT
        id,
        organization_id,
        total_amount,
        currency,
        COALESCE(opening_amount_paid, 0)::numeric AS opening_amount_paid,
        COALESCE(amount_paid, 0)::numeric AS previous_amount_paid,
        status,
        due_date
      FROM invoices
      WHERE id = ${invoiceId}
        AND organization_id = ${auth.organizationId}
      FOR UPDATE
    ),
    ledger_totals AS (
      SELECT
        COALESCE(SUM(p.amount), 0)::numeric AS ledger_paid
      FROM invoice_payments p
      LEFT JOIN invoice_payment_reversals r
        ON r.payment_id = p.id
       AND r.organization_id = p.organization_id
      WHERE p.invoice_id = ${invoiceId}
        AND p.organization_id = ${auth.organizationId}
        AND r.id IS NULL
    ),
    calculated AS (
      SELECT
        i.*,
        l.ledger_paid,
        (i.opening_amount_paid + l.ledger_paid)::numeric AS paid_before,
        (i.total_amount - i.opening_amount_paid - l.ledger_paid)::numeric AS outstanding_before
      FROM locked_invoice i
      CROSS JOIN ledger_totals l
    ),
    inserted_payment AS (
      INSERT INTO invoice_payments (
        organization_id,
        invoice_id,
        amount,
        currency,
        payment_date,
        payment_method,
        reference,
        recorded_by_user_id
      )
      SELECT
        organization_id,
        id,
        ${amount},
        ${currency},
        ${paymentDate}::date,
        ${method},
        ${reference},
        ${auth.user.id}
      FROM calculated
      WHERE total_amount > 0
        AND opening_amount_paid >= 0
        AND opening_amount_paid <= total_amount
        AND ${currency} = UPPER(currency)
        AND ${amount} <= outstanding_before
      RETURNING *
    ),
    updated_invoice AS (
      UPDATE invoices i
      SET
        amount_paid = c.paid_before + p.amount,
        balance_due = GREATEST(c.total_amount - c.paid_before - p.amount, 0),
        status = CASE
          WHEN c.paid_before + p.amount >= c.total_amount THEN 'paid'
          WHEN c.status = 'paid' THEN
            CASE
              WHEN c.due_date IS NOT NULL AND c.due_date < CURRENT_DATE THEN 'overdue'
              ELSE 'sent'
            END
          ELSE c.status
        END,
        updated_at = NOW()
      FROM calculated c
      JOIN inserted_payment p ON p.invoice_id = c.id
      WHERE i.id = c.id
        AND i.organization_id = c.organization_id
      RETURNING i.*
    ),
    audit_entry AS (
      INSERT INTO invoice_payment_audit_logs (
        organization_id,
        invoice_id,
        payment_id,
        actor_user_id,
        action,
        before_state,
        after_state
      )
      SELECT
        u.organization_id,
        u.id,
        p.id,
        ${auth.user.id},
        'payment_recorded',
        jsonb_build_object(
          'amount_paid', c.paid_before,
          'balance_due', c.outstanding_before,
          'status', c.status
        ),
        jsonb_build_object(
          'amount_paid', u.amount_paid,
          'balance_due', u.balance_due,
          'status', u.status,
          'payment_amount', p.amount,
          'currency', p.currency
        )
      FROM updated_invoice u
      JOIN inserted_payment p ON p.invoice_id = u.id
      JOIN calculated c ON c.id = u.id
      RETURNING id
    )
    SELECT
      u.id AS invoice_id,
      u.amount_paid,
      u.balance_due,
      u.status,
      p.id AS payment_id,
      p.amount,
      p.currency,
      p.payment_date,
      p.payment_method,
      p.reference,
      p.created_at
    FROM updated_invoice u
    JOIN inserted_payment p ON p.invoice_id = u.id
    CROSS JOIN audit_entry
    `
  ]);
  const paymentResult = paymentResults[1];

  if (!paymentResult.length) {
    const invoiceExists = await sql`
      SELECT id, total_amount, currency,
             COALESCE(opening_amount_paid, 0) AS opening_amount_paid
      FROM invoices
      WHERE id = ${invoiceId}
        AND organization_id = ${auth.organizationId}
      LIMIT 1
    `;

    if (!invoiceExists.length) {
      return json({ error: "Invoice not found" }, 404);
    }

    if (String(invoiceExists[0].currency).toUpperCase() !== currency) {
      return json({ error: "Payment currency must match the invoice currency" }, 409);
    }

    return json({
      error: "Payment exceeds the outstanding balance or the invoice has invalid opening payment data"
    }, 409);
  }

  return json({
    message: "Payment recorded successfully",
    payment: paymentResult[0]
  }, 201);
}

// INVOICE PAYMENT LEDGER - REVERSE PAYMENT
const paymentReversalRouteMatch = path.match(/^\/api\/invoices\/([^/]+)\/payments\/([^/]+)\/reverse$/);
if (
  request.method === "POST" &&
  paymentReversalRouteMatch
) {
  const permission = await requirePermission("invoices.payment.record");
  if (permission.error) return permission.error;

  const { auth } = permission;
  const invoiceId = paymentReversalRouteMatch[1];
  const paymentId = paymentReversalRouteMatch[2];
  const body = await request.json();
  const reason = String(body.reason ?? "").trim();

  if (!reason || reason.length > 1000) {
    return json({ error: "A reversal reason of no more than 1000 characters is required" }, 400);
  }

  const reversalResults = await sql.transaction([
    sql`
      SELECT id
      FROM invoices
      WHERE id = ${invoiceId}
        AND organization_id = ${auth.organizationId}
      FOR UPDATE
    `,
    sql`
    WITH locked_invoice AS MATERIALIZED (
      SELECT
        id,
        organization_id,
        total_amount,
        COALESCE(opening_amount_paid, 0)::numeric AS opening_amount_paid,
        status,
        due_date
      FROM invoices
      WHERE id = ${invoiceId}
        AND organization_id = ${auth.organizationId}
      FOR UPDATE
    ),
    target_payment AS MATERIALIZED (
      SELECT p.*
      FROM invoice_payments p
      JOIN locked_invoice i
        ON i.id = p.invoice_id
       AND i.organization_id = p.organization_id
      WHERE p.id = ${paymentId}
      FOR UPDATE
    ),
    ledger_before AS (
      SELECT
        COALESCE(SUM(p.amount), 0)::numeric AS ledger_paid
      FROM invoice_payments p
      LEFT JOIN invoice_payment_reversals r
        ON r.payment_id = p.id
       AND r.organization_id = p.organization_id
      WHERE p.invoice_id = ${invoiceId}
        AND p.organization_id = ${auth.organizationId}
        AND r.id IS NULL
    ),
    inserted_reversal AS (
      INSERT INTO invoice_payment_reversals (
        organization_id,
        payment_id,
        reason,
        reversed_by_user_id
      )
      SELECT
        p.organization_id,
        p.id,
        ${reason},
        ${auth.user.id}
      FROM target_payment p
      WHERE NOT EXISTS (
        SELECT 1
        FROM invoice_payment_reversals existing
        WHERE existing.payment_id = p.id
          AND existing.organization_id = p.organization_id
      )
      RETURNING *
    ),
    updated_invoice AS (
      UPDATE invoices i
      SET
        amount_paid = GREATEST(
          l.opening_amount_paid + b.ledger_paid - p.amount,
          0
        ),
        balance_due = GREATEST(
          l.total_amount - GREATEST(
            l.opening_amount_paid + b.ledger_paid - p.amount,
            0
          ),
          0
        ),
        status = CASE
          WHEN GREATEST(l.opening_amount_paid + b.ledger_paid - p.amount, 0) >= l.total_amount
            THEN 'paid'
          WHEN l.status = 'paid' THEN
            CASE
              WHEN l.due_date IS NOT NULL AND l.due_date < CURRENT_DATE THEN 'overdue'
              ELSE 'sent'
            END
          ELSE l.status
        END,
        updated_at = NOW()
      FROM locked_invoice l
      CROSS JOIN ledger_before b
      JOIN target_payment p ON TRUE
      JOIN inserted_reversal r ON r.payment_id = p.id
      WHERE i.id = l.id
        AND i.organization_id = l.organization_id
      RETURNING i.*
    ),
    audit_entry AS (
      INSERT INTO invoice_payment_audit_logs (
        organization_id,
        invoice_id,
        payment_id,
        reversal_id,
        actor_user_id,
        action,
        before_state,
        after_state,
        reason
      )
      SELECT
        u.organization_id,
        u.id,
        p.id,
        r.id,
        ${auth.user.id},
        'payment_reversed',
        jsonb_build_object(
          'amount_paid', l.opening_amount_paid + b.ledger_paid,
          'status', l.status
        ),
        jsonb_build_object(
          'amount_paid', u.amount_paid,
          'balance_due', u.balance_due,
          'status', u.status
        ),
        ${reason}
      FROM updated_invoice u
      JOIN target_payment p ON p.invoice_id = u.id
      JOIN inserted_reversal r ON r.payment_id = p.id
      JOIN locked_invoice l ON l.id = u.id
      CROSS JOIN ledger_before b
      RETURNING id
    )
    SELECT
      u.id AS invoice_id,
      u.amount_paid,
      u.balance_due,
      u.status,
      p.id AS payment_id,
      r.id AS reversal_id,
      r.reason,
      r.reversed_at
    FROM updated_invoice u
    JOIN target_payment p ON p.invoice_id = u.id
    JOIN inserted_reversal r ON r.payment_id = p.id
    CROSS JOIN audit_entry
    `
  ]);
  const reversalResult = reversalResults[1];

  if (!reversalResult.length) {
    const invoiceExists = await sql`
      SELECT id
      FROM invoices
      WHERE id = ${invoiceId}
        AND organization_id = ${auth.organizationId}
      LIMIT 1
    `;

    if (!invoiceExists.length) {
      return json({ error: "Invoice not found" }, 404);
    }

    return json({
      error: "Payment was not found for this invoice or has already been reversed"
    }, 409);
  }

  return json({
    message: "Payment reversed successfully",
    reversal: reversalResult[0]
  }, 200);
}

// INVOICES - DELETE
      // ============================================================

      if (
        invoiceIdMatch &&
        request.method === "DELETE"
      ) {
        const permission = await requirePermission("invoices.delete");

        if (permission.error) return permission.error;
        const { auth } = permission;

        const invoiceId =
          invoiceIdMatch[1];

                const deleteResults = await sql.transaction([
          sql`
            SELECT id
            FROM invoices
            WHERE id = ${invoiceId}
              AND organization_id = ${auth.organizationId}
            FOR UPDATE
          `,
          sql`
            SELECT id
            FROM invoice_payments
            WHERE invoice_id = ${invoiceId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `,
          sql`
            DELETE FROM invoices
            WHERE id = ${invoiceId}
              AND organization_id = ${auth.organizationId}
              AND NOT EXISTS (
                SELECT 1
                FROM invoice_payments
                WHERE invoice_id = ${invoiceId}
                  AND organization_id = ${auth.organizationId}
              )
            RETURNING id
          `
        ]);

        const lockedInvoice = deleteResults[0];
        const paymentHistory = deleteResults[1];
        const result = deleteResults[2];

        if (lockedInvoice.length === 0) {
          return json(
            { error: "Invoice not found" },
            404
          );
        }

        if (paymentHistory.length > 0) {
          return json(
            {
              error: "This invoice cannot be deleted because it has payment history. Reverse or retain its payment records instead."
            },
            409
          );
        }

        if (result.length === 0) {
          return json(
            { error: "Invoice could not be deleted" },
            409
          );
        }

        if (result.length === 0) {
          return json(
            {
              error:
                "Invoice not found",
            },
            404
          );
        }

        return json({
          success: true,
          id: result[0].id,
        });
      }

      const invoiceStatusMatch =
        path.match(
          /^\/api\/invoices\/([^/]+)\/status$/
        );

      // ============================================================
      // INVOICES - PATCH STATUS
      // ============================================================

      if (
        invoiceStatusMatch &&
        request.method === "PATCH"
      ) {
        const permission = await requirePermission("invoices.status.update");

        if (permission.error) return permission.error;
        const { auth } = permission;

        const invoiceId =
          invoiceStatusMatch[1];

        const body =
          await request.json();

        const status = String(
          body.status || ""
        ).trim();

        const allowedStatuses = [
          "draft",
          "sent",
          "paid",
          "overdue",
          "cancelled",
        ];

        if (!status) {
          return json(
            {
              error:
                "Status is required",
            },
            400
          );
        }

        if (
          !allowedStatuses.includes(
            status
          )
        ) {
          return json(
            {
              error:
                "Invalid invoice status",
            },
            400
          );
        }

                const result = await sql`
          UPDATE invoices
          SET
            status = ${status},
            updated_at = NOW()
          WHERE id = ${invoiceId}
            AND organization_id = ${auth.organizationId}
            AND (
              ${status} <> 'paid'
              OR COALESCE(amount_paid, 0) >= COALESCE(total_amount, 0)
            )
          RETURNING *
        `;

                if (result.length === 0) {
          const existingInvoice = await sql`
            SELECT id
            FROM invoices
            WHERE id = ${invoiceId}
              AND organization_id = ${auth.organizationId}
            LIMIT 1
          `;

          if (existingInvoice.length === 0) {
            return json(
              {
                error:
                  "Invoice not found",
              },
              404
            );
          }

          return json(
            {
              error:
                "Invoice cannot be marked as paid while an outstanding balance remains",
            },
            409
          );
        }

        return json({
          invoice: result[0],
        });
      }

      // ============================================================
      // ADMIN ORGANIZATION MANAGEMENT
      // ============================================================

      const adminOrgMatch = path.match(
        /^\/api\/admin\/organizations(?:\/([^/]+))?(?:\/([^/]+))?$/
      );

      if (
        adminOrgMatch &&
        (
          request.method === "GET" ||
          request.method === "PUT" ||
          request.method === "DELETE"
        )
      ) {
        const platformAuth = await requirePlatformSuperadmin();

        if (platformAuth.error) {
          return platformAuth.error;
        }

        const authUser = platformAuth.user;

        const organizationId =
          adminOrgMatch[1] || null;

        const action =
          adminOrgMatch[2] || null;

        // ----------------------------------------------------------
        // ADMIN - GET ALL ORGANIZATIONS
        // ----------------------------------------------------------

        if (
          request.method === "GET" &&
          !organizationId
        ) {
          const result = await sql`
            SELECT
              o.id,
              o.name,
              o.slug,
              o.currency,
              o.organization_type,
              o.organization_category,
              o.organization_subtype,
              o.created_at,
              o.status,
              o.deactivated_at,
              o.archived_at,
              o.archived_by,
              COUNT(DISTINCT u.id)::int AS user_count

            FROM organizations o

            LEFT JOIN users u
              ON u.organization_id = o.id

            GROUP BY
              o.id,
              o.name,
              o.slug,
              o.currency,
              o.organization_type,
              o.organization_category,
              o.organization_subtype,
              o.created_at,
              o.status,
              o.deactivated_at,
              o.archived_at,
              o.archived_by

            ORDER BY o.created_at DESC
          `;
          const organizations =
            result.map((org) => ({
              ...org,

              user_count:
                Number(
                  org.user_count
                ) || 0,

              product_count:
                Number(
                  org.product_count
                ) || 0,
            }));

          return json({
            organizations,
          });
        }

        if (!organizationId) {
          return json(
            {
              error:
                "Organization ID is required",
            },
            400
          );
        }

        const organizationResult =
          await sql`
            SELECT
              id,
              name,
              slug,
              currency,
              organization_type,
              organization_category,
              organization_subtype,
              created_at,
              status,
              deactivated_at,
              archived_at,
              archived_by
            FROM organizations
            WHERE id = ${organizationId}
            LIMIT 1
          `;

        if (
          organizationResult.length ===
          0
        ) {
          return json(
            {
              error:
                "Organization not found",
            },
            404
          );
        }

        const organization =
          organizationResult[0];

        if (request.method === "GET") {
          return json({
            organization,
          });
        }

        // ----------------------------------------------------------
                // ----------------------------------------------------------
        // ADMIN - ORGANIZATION LIFECYCLE TRANSITIONS
        // ----------------------------------------------------------

        if (
          request.method === "PUT" &&
          ["deactivate", "reactivate", "archive", "restore"].includes(action)
        ) {
          const targetStatus =
            action === "deactivate" || action === "restore"
              ? "inactive"
              : action === "reactivate"
                ? "active"
                : "archived";

          let reason = "";

          try {
            const body = await request.json();
            reason = String(body?.reason || "").trim().slice(0, 1000);
          } catch {
            // Reason is optional.
          }

          const transitionResult = await sql`
            WITH target AS MATERIALIZED (
              SELECT
                id,
                status
              FROM organizations
              WHERE id = ${organizationId}
              FOR UPDATE
            ),

            updated AS (
              UPDATE organizations o
              SET
                status = ${targetStatus},

                deactivated_at = CASE
                  WHEN ${targetStatus} = 'inactive'
                    THEN NOW()
                  ELSE NULL
                END,

                archived_at = CASE
                  WHEN ${targetStatus} = 'archived'
                    THEN NOW()
                  ELSE NULL
                END,

                archived_by = CASE
                  WHEN ${targetStatus} = 'archived'
                    THEN ${authUser.userId}::uuid
                  ELSE NULL
                END

              FROM target t

              WHERE o.id = t.id
                AND (
                  (${action} = 'deactivate' AND t.status = 'active')
                  OR
                  (${action} = 'reactivate' AND t.status = 'inactive')
                  OR
                  (${action} = 'archive' AND t.status IN ('active', 'inactive'))
                  OR
                  (${action} = 'restore' AND t.status = 'archived')
                )

              RETURNING
                o.id,
                o.name,
                o.slug,
                o.status,
                o.deactivated_at,
                o.archived_at,
                o.archived_by
            ),

            audit AS (
              INSERT INTO organization_lifecycle_audit (
                organization_id,
                previous_status,
                new_status,
                changed_by,
                reason
              )

              SELECT
                updated.id,
                target.status,
                updated.status,
                ${authUser.userId}::uuid,
                ${reason}

              FROM updated
              INNER JOIN target
                ON target.id = updated.id

              RETURNING id
            )

            SELECT
              updated.*,
              (SELECT COUNT(*)::int FROM audit) AS audit_count

            FROM updated
          `;

          if (transitionResult.length === 0) {
            return json(
              {
                error:
                  "This lifecycle transition is not permitted from the organization's current status.",
              },
              409
            );
          }

          const messages = {
            deactivate: "Organization deactivated. Records and user relationships preserved.",
            reactivate: "Organization reactivated.",
            archive: "Organization archived. Historical records preserved.",
            restore: "Organization restored to inactive status. Explicit reactivation is required."
          };

          return json({
            success: true,
            message: messages[action],
            organization: transitionResult[0]
          });
        }

        // ----------------------------------------------------------
        // ADMIN - PERMANENT DELETION DISABLED
        // ----------------------------------------------------------

        if (
          request.method === "DELETE"
        ) {
          return json(
            {
              error:
                "Permanent organization deletion is disabled. Archive the organization instead.",
            },
            405
          );
        }
        return json(
          {
            error:
              "Unsupported organization action",
          },
          400
        );
      }

      // ============================================================
      // CURRENCIES
      // ============================================================

      if (
        path === "/api/currencies" &&
        request.method === "GET"
      ) {
        const result =
          await sql`
            SELECT *
            FROM currencies
            ORDER BY code
          `;

        return json(result);
      }

      // ============================================================
      // UPDATE ORGANIZATION CLASSIFICATION
      // ============================================================
      //
      // PUT:
      // /api/organizations/:id/classification
      //
      // Body:
      // {
      //   "organization_category": "healthcare",
      //   "organization_subtype": "hospital"
      // }
      //
      // This endpoint is authenticated and can only modify
      // the organization belonging to the current login.
      // ============================================================

      const classificationMatch =
        path.match(
          /^\/api\/organizations\/([^/]+)\/classification$/
        );

      if (
        classificationMatch &&
        request.method === "PUT"
      ) {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        const organizationId =
          classificationMatch[1];

        if (
          organizationId !==
          auth.organizationId
        ) {
          return json(
            {
              error:
                "Organization access denied",
            },
            403
          );
        }

        const body =
          await request.json();

        const categoryInput =
          body.organization_category ??
          body.organizationCategory ??
          body.organization_type ??
          body.organizationType;

        const subtypeInput =
          body.organization_subtype ??
          body.organizationSubtype;

        const classification =
          resolveOrganizationClassification(
            categoryInput,
            subtypeInput,
            {
              allowDefaultSubtype:
                true,
            }
          );

        if (classification.error) {
          return json(
            {
              error:
                classification.error,
            },
            400
          );
        }

        const result = await sql`
          UPDATE organizations
          SET
            organization_category =
              ${classification.category},

            organization_subtype =
              ${classification.subtype},

            organization_type =
              ${classification.category}

          WHERE id = ${organizationId}

          RETURNING *
        `;

        if (result.length === 0) {
          return json(
            {
              error:
                "Organization not found",
            },
            404
          );
        }

        return json({
          success: true,
          organization: result[0],
        });
      }

      // ============================================================
      // UPDATE ORGANIZATION CURRENCY
      // ============================================================

      const currencyMatch = path.match(
        /^\/api\/organizations\/([^/]+)\/currency$/
      );

      if (
        currencyMatch &&
        request.method === "PUT"
      ) {
        const auth = await requireAuth();

        if (auth.error) return auth.error;

        const organizationId =
          currencyMatch[1];

        if (
          organizationId !==
          auth.organizationId
        ) {
          return json(
            {
              error:
                "Organization access denied",
            },
            403
          );
        }

        const body =
          await request.json();

        const currency = String(
          body.currency || ""
        ).trim();

        if (!currency) {
          return json(
            {
              error:
                "Currency is required",
            },
            400
          );
        }

        const result = await sql`
          UPDATE organizations
          SET currency = ${currency}
          WHERE id = ${organizationId}
          RETURNING *
        `;

        if (result.length === 0) {
          return json(
            {
              error:
                "Organization not found",
            },
            404
          );
        }

        return json({
          organization:
            result[0],
        });
      }

      // ============================================================

// ============================================================
// ============================================================
// ORGANIZATION BUSINESS DETAILS
// ============================================================

const businessDetailsMatch = path.match(
  /^\/api\/organizations\/([^/]+)\/business-details$/
);

if (
  businessDetailsMatch &&
  ["GET", "PUT"].includes(request.method)
) {
  const organizationId = decodeURIComponent(
    businessDetailsMatch[1]
  );

  const auth = await requireAuth();

  if (auth.error) return auth.error;

  if (String(auth.organizationId) !== String(organizationId)) {
    return json({ error: "Organization access denied" }, 403);
  }

  if (request.method === "GET") {
    const rows = await sql`
      SELECT *
      FROM organization_business_details
      WHERE organization_id = ${organizationId}
      LIMIT 1
    `;

    const businessDetails = rows[0] || {
      organization_id: organizationId,
      trading_name: "",
      address_line1: "",
      address_line2: "",
      city: "",
      region: "",
      postal_code: "",
      country: "",
      phone: "",
      email: "",
      website: "",
      tax_number: "",
      vat_number: "",
    };

    return json({ business_details: businessDetails });
  }

  const body = await request.json();

  const fields = {
    trading_name: 200,
    address_line1: 300,
    address_line2: 300,
    city: 120,
    region: 120,
    postal_code: 40,
    country: 120,
    phone: 60,
    email: 254,
    website: 300,
    tax_number: 100,
    vat_number: 100,
  };

  const details = {};

  for (const [field, maxLength] of Object.entries(fields)) {
    details[field] = String(body[field] || "")
      .trim()
      .slice(0, maxLength);
  }

  const result = await sql`
    INSERT INTO organization_business_details (
      organization_id,
      trading_name,
      address_line1,
      address_line2,
      city,
      region,
      postal_code,
      country,
      phone,
      email,
      website,
      tax_number,
      vat_number,
      updated_at
    )
    VALUES (
      ${organizationId},
      ${details.trading_name},
      ${details.address_line1},
      ${details.address_line2},
      ${details.city},
      ${details.region},
      ${details.postal_code},
      ${details.country},
      ${details.phone},
      ${details.email},
      ${details.website},
      ${details.tax_number},
      ${details.vat_number},
      NOW()
    )
    ON CONFLICT (organization_id)
    DO UPDATE SET
      trading_name = EXCLUDED.trading_name,
      address_line1 = EXCLUDED.address_line1,
      address_line2 = EXCLUDED.address_line2,
      city = EXCLUDED.city,
      region = EXCLUDED.region,
      postal_code = EXCLUDED.postal_code,
      country = EXCLUDED.country,
      phone = EXCLUDED.phone,
      email = EXCLUDED.email,
      website = EXCLUDED.website,
      tax_number = EXCLUDED.tax_number,
      vat_number = EXCLUDED.vat_number,
      updated_at = NOW()
    RETURNING *
  `;

  return json({ business_details: result[0] });
}

// ============================================================
// ORGANIZATION LOGO MANAGEMENT
// ============================================================

const organizationLogoMatch =
  path.match(/^\/api\/organizations\/([^/]+)\/logo$/);

if (
  organizationLogoMatch &&
  ["GET", "PUT", "DELETE"].includes(request.method)
) {
  const organizationId = decodeURIComponent(
    organizationLogoMatch[1]
  );

  const auth = await requireAuth();

  if (auth.error) {
    return auth.error;
  }

  if (String(auth.organizationId) !== String(organizationId)) {
    return json(
      { error: "You are not authorized to manage this organization's logo" },
      403
    );
  }

  if (!env.ORGANIZATION_ASSETS) {
    return json(
      { error: "Organization asset storage is not configured" },
      500
    );
  }

  const organizationRows = await sql`
    SELECT id, logo_key
    FROM organizations
    WHERE id = ${organizationId}
    LIMIT 1
  `;

  if (organizationRows.length === 0) {
    return json({ error: "Organization not found" }, 404);
  }

  const existingLogoKey = organizationRows[0].logo_key;

  // GET ORGANIZATION LOGO
  if (request.method === "GET") {
    if (!existingLogoKey) {
      return json({ error: "Organization logo not found" }, 404);
    }

    const logoObject = await env.ORGANIZATION_ASSETS.get(
      existingLogoKey
    );

    if (!logoObject) {
      return json({ error: "Organization logo file not found" }, 404);
    }

    const headers = new Headers(corsHeaders);

    logoObject.writeHttpMetadata(headers);

    headers.set(
      "Content-Type",
      logoObject.httpMetadata?.contentType || "application/octet-stream"
    );
    headers.set("Cache-Control", "private, no-store");
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Content-Disposition", "inline");

    return new Response(logoObject.body, {
      status: 200,
      headers,
    });
  }

  // DELETE ORGANIZATION LOGO
  if (request.method === "DELETE") {
    if (!existingLogoKey) {
      return json({ message: "Organization has no logo" });
    }

    await sql`
      UPDATE organizations
      SET logo_key = NULL
      WHERE id = ${organizationId}
    `;

    await env.ORGANIZATION_ASSETS.delete(existingLogoKey);

    return json({ message: "Organization logo removed" });
  }

  // UPLOAD OR REPLACE ORGANIZATION LOGO
  if (request.method === "PUT") {
    const contentLength = Number(
      request.headers.get("Content-Length") || 0
    );

    if (contentLength > 5 * 1024 * 1024 + 65536) {
      return json({ error: "Logo upload exceeds the 5 MB limit" }, 413);
    }

    const formData = await request.formData();
    const file = formData.get("logo");

    if (
      !file ||
      typeof file.arrayBuffer !== "function" ||
      typeof file.size !== "number"
    ) {
      return json({ error: "Please select a logo image" }, 400);
    }

    const MAX_LOGO_SIZE = 5 * 1024 * 1024;

    if (file.size === 0 || file.size > MAX_LOGO_SIZE) {
      return json(
        { error: "Logo must be larger than 0 bytes and no more than 5 MB" },
        400
      );
    }

    if (!["image/png", "image/jpeg"].includes(file.type)) {
      return json(
        { error: "Only PNG and JPEG logo images are supported" },
        400
      );
    }

    const imageBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(imageBuffer);

    let width = 0;
    let height = 0;
    let extension = "";

    // Validate PNG signature and read IHDR dimensions.
    const isPNG =
      bytes.length >= 24 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4E &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0D &&
      bytes[5] === 0x0A &&
      bytes[6] === 0x1A &&
      bytes[7] === 0x0A &&
      bytes[12] === 0x49 &&
      bytes[13] === 0x48 &&
      bytes[14] === 0x44 &&
      bytes[15] === 0x52;

    if (file.type === "image/png") {
      if (!isPNG) {
        return json({ error: "The uploaded file is not a valid PNG image" }, 400);
      }

      width =
        bytes[16] * 16777216 +
        bytes[17] * 65536 +
        bytes[18] * 256 +
        bytes[19];

      height =
        bytes[20] * 16777216 +
        bytes[21] * 65536 +
        bytes[22] * 256 +
        bytes[23];

      extension = "png";
    }

    // Validate JPEG signature and find its dimensions.
    if (file.type === "image/jpeg") {
      if (
        bytes.length < 4 ||
        bytes[0] !== 0xFF ||
        bytes[1] !== 0xD8
      ) {
        return json({ error: "The uploaded file is not a valid JPEG image" }, 400);
      }

      let offset = 2;
      let dimensionsFound = false;

      while (offset + 4 < bytes.length) {
        if (bytes[offset] !== 0xFF) {
          offset++;
          continue;
        }

        while (offset < bytes.length && bytes[offset] === 0xFF) {
          offset++;
        }

        const marker = bytes[offset++];

        if (
          marker === 0xD8 ||
          marker === 0xD9 ||
          marker === 0x01 ||
          (marker >= 0xD0 && marker <= 0xD7)
        ) {
          continue;
        }

        if (offset + 1 >= bytes.length) {
          break;
        }

        const segmentLength =
          (bytes[offset] << 8) | bytes[offset + 1];

        if (
          segmentLength < 2 ||
          offset + segmentLength > bytes.length
        ) {
          break;
        }

        const isSOF =
          [
            0xC0, 0xC1, 0xC2, 0xC3,
            0xC5, 0xC6, 0xC7,
            0xC9, 0xCA, 0xCB,
            0xCD, 0xCE, 0xCF
          ].includes(marker);

        if (isSOF && segmentLength >= 7) {
          height = (bytes[offset + 3] << 8) | bytes[offset + 4];
          width = (bytes[offset + 5] << 8) | bytes[offset + 6];
          dimensionsFound = true;
          break;
        }

        offset += segmentLength;
      }

      if (!dimensionsFound) {
        return json(
          { error: "Could not read JPEG image dimensions" },
          400
        );
      }

      extension = "jpg";
    }

    if (
      !Number.isSafeInteger(width) ||
      !Number.isSafeInteger(height) ||
      width < 1 ||
      height < 1 ||
      width > 3000 ||
      height > 3000
    ) {
      return json(
        { error: "Logo dimensions must not exceed 3000 x 3000 pixels" },
        400
      );
    }

    const newLogoKey =
      `organizations/${organizationId}/logos/${crypto.randomUUID()}.${extension}`;

    await env.ORGANIZATION_ASSETS.put(
      newLogoKey,
      imageBuffer,
      {
        httpMetadata: {
          contentType: file.type,
        },
      }
    );

    try {
      await sql`
        UPDATE organizations
        SET logo_key = ${newLogoKey}
        WHERE id = ${organizationId}
      `;
    } catch (databaseError) {
      await env.ORGANIZATION_ASSETS.delete(newLogoKey);
      throw databaseError;
    }

    if (existingLogoKey) {
      await env.ORGANIZATION_ASSETS.delete(existingLogoKey);
    }

    return json({
      message: "Organization logo uploaded successfully",
      has_logo: true,
    });
  }
}

// ============================================================
// END ORGANIZATION LOGO MANAGEMENT
// ============================================================

      // ENDPOINT NOT FOUND
      // ============================================================

      return json(
        {
          error: "Endpoint not found",
          path,
          method: request.method,
        },
        404
      );
    } catch (error) {
      console.error(
        "Worker error:",
        error
      );

      return json(
        {
          error: "Internal server error"
        },
        500
      );
    }
  },
};

// ================================================================
// JWT CREATION
// ================================================================

async function createToken(
  payload,
  secret
) {
  if (!secret) {
    throw new Error(
      "JWT_SECRET is not configured"
    );
  }

  const header = base64url(
    new TextEncoder().encode(
      JSON.stringify({
        alg: "HS256",
        typ: "JWT",
      })
    )
  );

  const encodedPayload =
    base64url(
      new TextEncoder().encode(
        JSON.stringify(payload)
      )
    );

  const data =
    `${header}.${encodedPayload}`;

  const key =
    await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(
        secret
      ),
      {
        name: "HMAC",
        hash: "SHA-256",
      },
      false,
      ["sign"]
    );

  const signature =
    await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(
        data
      )
    );

  return `${data}.${base64url(
    new Uint8Array(signature)
  )}`;
}

// ================================================================
// JWT VERIFICATION
// ================================================================

async function verifyToken(
  token,
  secret
) {
  if (!secret) {
    throw new Error(
      "JWT_SECRET is not configured"
    );
  }

  const parts =
    token.split(".");

  if (parts.length !== 3) {
    throw new Error(
      "Invalid JWT"
    );
  }

  const [
    encodedHeader,
    encodedPayload,
    encodedSignature,
  ] = parts;

  const data =
    `${encodedHeader}.${encodedPayload}`;

  const key =
    await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      {
        name: "HMAC",
        hash: "SHA-256",
      },
      false,
      ["verify"]
    );

  const signature = base64urlDecode(encodedSignature);

  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    signature,
    new TextEncoder().encode(data)
  );

  if (!valid) {
    throw new Error("Invalid JWT signature");
  }

  const header = JSON.parse(
    new TextDecoder().decode(base64urlDecode(encodedHeader))
  );

  if (!header || header.alg !== "HS256" || header.typ !== "JWT") {
    throw new Error("Invalid JWT header");
  }

  const payload = JSON.parse(
    new TextDecoder().decode(base64urlDecode(encodedPayload))
  );

  if (!Number.isFinite(payload?.exp)) {
    throw new Error("JWT expiry is missing or invalid");
  }

  if (payload.exp <= Math.floor(Date.now() / 1000)) {
    throw new Error("JWT expired");
  }

  return payload;
}

// ================================================================
// BASE64URL ENCODE / DECODE
// ================================================================

function base64url(bytes) {
  let binary = "";

  for (
    const byte of bytes
  ) {
    binary += String.fromCharCode(
      byte
    );
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64urlDecode(value) {
  const padded =
    value
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(
        value.length +
          ((4 -
            (value.length % 4)) %
            4),
        "="
      );

  const binary =
    atob(padded);

  return Uint8Array.from(
    binary,
    (char) =>
      char.charCodeAt(0)
  );
}

















export { FezherRealtimeHub } from "./realtime.js";
