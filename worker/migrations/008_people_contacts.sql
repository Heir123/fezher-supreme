-- Migration 008: People Parent/Guardian and Next of Kin contacts.
-- Historical record: this migration was manually applied successfully
-- to the production Neon database on 2026-12-25.
-- Do not execute again against that database.

BEGIN;

CREATE TABLE IF NOT EXISTS public.people_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  person_id UUID NOT NULL,
  contact_type TEXT NOT NULL
    CHECK (
      contact_type IN (
        'parent_guardian_1',
        'parent_guardian_2',
        'next_of_kin'
      )
    ),
  full_name TEXT NOT NULL,
  relationship TEXT,
  phone TEXT,
  alternative_phone TEXT,
  email TEXT,
  address TEXT,
  is_emergency_contact BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT people_contacts_person_fk
    FOREIGN KEY (organization_id, person_id)
    REFERENCES public.people (organization_id, id),
  CONSTRAINT people_contacts_emergency_type_check
    CHECK (
      contact_type = 'next_of_kin'
      OR is_emergency_contact = FALSE
    )
);

CREATE INDEX IF NOT EXISTS idx_people_contacts_person
  ON public.people_contacts (organization_id, person_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_people_contacts_one_active_slot
  ON public.people_contacts (organization_id, person_id, contact_type)
  WHERE is_active = TRUE;

GRANT SELECT, INSERT, UPDATE
  ON public.people_contacts
  TO fezher_app;

COMMIT;