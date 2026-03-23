
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  new_business_id uuid;
  biz_name text;
  biz_website text;
  display text;
BEGIN
  display := COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1));
  biz_name := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'business_name'), ''), display || ' - עסק');
  biz_website := NEW.raw_user_meta_data->>'website';

  INSERT INTO public.profiles (user_id, email, display_name)
  VALUES (NEW.id, NEW.email, display);

  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'owner');

  INSERT INTO public.businesses (name, owner_id, whatsapp_number)
  VALUES (biz_name, NEW.id, '')
  RETURNING id INTO new_business_id;

  INSERT INTO public.subscriptions (user_id, customer_name, customer_email, customer_website, plan, status, business_id)
  VALUES (NEW.id, display, NEW.email, biz_website, 'basic', 'trial', new_business_id);

  RETURN NEW;
END;
$function$;
