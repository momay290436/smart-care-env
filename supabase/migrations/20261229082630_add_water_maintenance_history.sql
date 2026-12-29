CREATE TABLE public.water_maintenance_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_id uuid REFERENCES public.water_maintenance_schedule(id) ON DELETE SET NULL,
  asset_id uuid REFERENCES public.water_assets(id) ON DELETE SET NULL,
  task_name text NOT NULL,
  asset_name text NOT NULL DEFAULT '',
  inspected_on date NOT NULL DEFAULT CURRENT_DATE,
  inspector_id uuid NOT NULL REFERENCES auth.users(id),
  inspector_name text NOT NULL DEFAULT '',
  result text NOT NULL CHECK (result IN ('pass', 'fail')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX water_maintenance_logs_schedule_inspected_on_idx
  ON public.water_maintenance_logs (schedule_id, inspected_on DESC);

ALTER TABLE public.water_maintenance_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read water maintenance logs"
  ON public.water_maintenance_logs FOR SELECT
  TO authenticated USING (true);

CREATE OR REPLACE FUNCTION public.record_water_maintenance(
  p_schedule_id uuid,
  p_inspected_on date,
  p_result text,
  p_notes text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_task_name text;
  v_asset_id uuid;
  v_asset_name text;
  v_frequency_months integer;
  v_inspector_name text;
  v_log_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_inspected_on IS NULL OR p_inspected_on > (now() AT TIME ZONE 'Asia/Bangkok')::date THEN
    RAISE EXCEPTION 'Inspection date must not be in the future';
  END IF;

  IF p_result IS NULL OR p_result NOT IN ('pass', 'fail') THEN
    RAISE EXCEPTION 'Invalid inspection result';
  END IF;

  SELECT
    s.task_name,
    s.asset_id,
    COALESCE(a.name, ''),
    COALESCE(
      s.frequency_months,
      CASE s.frequency
        WHEN 'monthly' THEN 1
        WHEN 'quarterly' THEN 3
        WHEN 'biannual' THEN 6
        WHEN 'yearly' THEN 12
        ELSE 1
      END
    )
  INTO v_task_name, v_asset_id, v_asset_name, v_frequency_months
  FROM public.water_maintenance_schedule AS s
  LEFT JOIN public.water_assets AS a ON a.id = s.asset_id
  WHERE s.id = p_schedule_id
  FOR UPDATE OF s;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Maintenance schedule not found';
  END IF;

  SELECT COALESCE(NULLIF(p.full_name, ''), 'ผู้ใช้งาน')
  INTO v_inspector_name
  FROM public.profiles AS p
  WHERE p.auth_id = v_user_id;

  INSERT INTO public.water_maintenance_logs (
    schedule_id, asset_id, task_name, asset_name, inspected_on,
    inspector_id, inspector_name, result, notes
  )
  VALUES (
    p_schedule_id, v_asset_id, v_task_name, v_asset_name, p_inspected_on,
    v_user_id, COALESCE(v_inspector_name, 'ผู้ใช้งาน'), p_result, NULLIF(p_notes, '')
  )
  RETURNING id INTO v_log_id;

  UPDATE public.water_maintenance_schedule
  SET last_inspected_date = GREATEST(
        COALESCE(last_inspected_date, p_inspected_on),
        p_inspected_on
      ),
      last_done = GREATEST(COALESCE(last_done, p_inspected_on), p_inspected_on),
      next_due = (
        GREATEST(COALESCE(last_inspected_date, p_inspected_on), p_inspected_on)
        + make_interval(months => GREATEST(v_frequency_months, 1))
      )::date,
      status = 'pending',
      updated_at = now()
  WHERE id = p_schedule_id;

  RETURN v_log_id;
END;
$$;

REVOKE ALL ON FUNCTION public.record_water_maintenance(uuid, date, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_water_maintenance(uuid, date, text, text) TO authenticated;
