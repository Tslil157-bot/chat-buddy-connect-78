
-- Function to check if a business can accept more leads based on its subscription plan
CREATE OR REPLACE FUNCTION public.check_business_lead_limit(p_business_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_plan text;
  v_status text;
  v_limit integer;
  v_current_count integer;
  v_allowed boolean;
BEGIN
  -- Get the subscription plan for this business
  SELECT plan, status INTO v_plan, v_status
  FROM public.subscriptions
  WHERE business_id = p_business_id
  LIMIT 1;

  -- If no subscription found, allow (fallback)
  IF v_plan IS NULL THEN
    RETURN jsonb_build_object('allowed', true, 'current_count', 0, 'limit', 50, 'plan', 'basic');
  END IF;

  -- Determine limit based on plan
  CASE v_plan
    WHEN 'premium' THEN v_limit := -1; -- unlimited
    WHEN 'pro' THEN v_limit := 200;
    ELSE v_limit := 50; -- basic
  END CASE;

  -- Count leads for this business in the current calendar month
  SELECT COUNT(*) INTO v_current_count
  FROM public.leads
  WHERE business_id = p_business_id
    AND created_at >= date_trunc('month', now())
    AND created_at < date_trunc('month', now()) + interval '1 month';

  -- Check if allowed
  IF v_limit = -1 THEN
    v_allowed := true;
  ELSE
    v_allowed := v_current_count < v_limit;
  END IF;

  RETURN jsonb_build_object(
    'allowed', v_allowed,
    'current_count', v_current_count,
    'limit', CASE WHEN v_limit = -1 THEN 999999 ELSE v_limit END,
    'plan', v_plan,
    'status', v_status
  );
END;
$$;

-- Grant execute to anon so the embed widget can check limits
GRANT EXECUTE ON FUNCTION public.check_business_lead_limit(uuid) TO anon;
GRANT EXECUTE ON FUNCTION public.check_business_lead_limit(uuid) TO authenticated;
