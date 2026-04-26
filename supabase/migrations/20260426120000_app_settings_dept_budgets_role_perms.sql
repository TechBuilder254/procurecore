-- Per-company app settings, department budgets, and org role permissions (replaces localStorage in admin)

CREATE TABLE IF NOT EXISTS public.app_settings (
  company_id uuid PRIMARY KEY REFERENCES public.companies (id) ON DELETE CASCADE,
  approval_levels smallint NOT NULL DEFAULT 1 CHECK (approval_levels IN (1, 2)),
  require_manager_for_all boolean NOT NULL DEFAULT false,
  email_digest boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.department_budgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies (id) ON DELETE CASCADE,
  name text NOT NULL,
  budget_limit numeric NOT NULL DEFAULT 0,
  amount_used numeric NOT NULL DEFAULT 0,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS department_budgets_company_id_idx ON public.department_budgets (company_id);

CREATE TABLE IF NOT EXISTS public.org_role_permissions (
  company_id uuid NOT NULL REFERENCES public.companies (id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('employee', 'manager', 'admin')),
  permissions jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (company_id, role)
);

ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.department_budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.org_role_permissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY app_settings_select ON public.app_settings
  FOR SELECT USING (
    company_id = (SELECT p.company_id FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
  );

CREATE POLICY app_settings_all_admin ON public.app_settings
  FOR ALL USING (
    company_id = (SELECT p.company_id FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
    AND (SELECT p.role FROM public.profiles p WHERE p.id = (SELECT auth.uid())) = 'admin'
  )
  WITH CHECK (
    company_id = (SELECT p.company_id FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
  );

CREATE POLICY dept_budgets_select ON public.department_budgets
  FOR SELECT USING (
    company_id = (SELECT p.company_id FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
  );

CREATE POLICY dept_budgets_all_admin ON public.department_budgets
  FOR ALL USING (
    company_id = (SELECT p.company_id FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
    AND (SELECT p.role FROM public.profiles p WHERE p.id = (SELECT auth.uid())) = 'admin'
  )
  WITH CHECK (
    company_id = (SELECT p.company_id FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
  );

CREATE POLICY org_role_perms_select ON public.org_role_permissions
  FOR SELECT USING (
    company_id = (SELECT p.company_id FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
  );

CREATE POLICY org_role_perms_all_admin ON public.org_role_permissions
  FOR ALL USING (
    company_id = (SELECT p.company_id FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
    AND (SELECT p.role FROM public.profiles p WHERE p.id = (SELECT auth.uid())) = 'admin'
  )
  WITH CHECK (
    company_id = (SELECT p.company_id FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
  );
