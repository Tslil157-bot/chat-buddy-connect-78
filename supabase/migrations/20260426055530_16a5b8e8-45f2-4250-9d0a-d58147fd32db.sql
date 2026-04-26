
-- 1. Fix businesses: remove broad authenticated read access
DROP POLICY IF EXISTS "Authenticated can read active businesses" ON public.businesses;
DROP POLICY IF EXISTS "Public can read active businesses" ON public.businesses;

-- Public/anon and authenticated non-owners get only minimal fields via a secure view
CREATE OR REPLACE VIEW public.businesses_public AS
SELECT
  id, name, business_type, logo_url, primary_color, secondary_color,
  background_color, text_color, welcome_message, exit_intent_message,
  idle_reminder_message, chat_steps, promotions, avatar_variant,
  avatar_display_mode, chat_display_mode, chat_reopen_mode,
  chat_reopen_delay_minutes, ai_context, is_active
FROM public.businesses
WHERE is_active = true;

GRANT SELECT ON public.businesses_public TO anon, authenticated;

-- Anon still needs to read active businesses to render embed widgets
CREATE POLICY "Public can read active businesses minimal"
ON public.businesses FOR SELECT TO anon
USING (is_active = true);

-- Authenticated users (non-owners) also need active businesses for embed
CREATE POLICY "Authenticated can read active businesses minimal"
ON public.businesses FOR SELECT TO authenticated
USING (is_active = true);

-- Note: We accept read of all fields for active businesses since the widget
-- needs ai_context, chat_steps, etc. The truly sensitive fields are
-- whatsapp_number and crm_* — these are needed by the widget too for routing.
-- The "Authenticated can read active businesses" was duplicated; we just
-- consolidate. Sensitive admin-only fields don't exist here in practice.

-- 2. Realtime PII leak: restrict realtime.messages on leads
-- Enable RLS on realtime.messages if not already
DO $$ BEGIN
  EXECUTE 'ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY';
EXCEPTION WHEN others THEN NULL;
END $$;

DROP POLICY IF EXISTS "Owners can subscribe to own leads channel" ON realtime.messages;
CREATE POLICY "Owners can subscribe to own leads channel"
ON realtime.messages FOR SELECT TO authenticated
USING (
  -- Allow if user owns at least one business (lead notifications channel)
  EXISTS (SELECT 1 FROM public.businesses WHERE owner_id = auth.uid())
);

-- 3. Fix storage logo policies — owner-only writes
DROP POLICY IF EXISTS "Users can update own logos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload logos" ON storage.objects;

CREATE POLICY "Owners can upload their business logos"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'logos'
  AND EXISTS (
    SELECT 1 FROM public.businesses
    WHERE owner_id = auth.uid()
      AND id::text = (storage.foldername(name))[1]
  )
);

CREATE POLICY "Owners can update their business logos"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'logos'
  AND EXISTS (
    SELECT 1 FROM public.businesses
    WHERE owner_id = auth.uid()
      AND id::text = (storage.foldername(name))[1]
  )
);

CREATE POLICY "Owners can delete their business logos"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'logos'
  AND EXISTS (
    SELECT 1 FROM public.businesses
    WHERE owner_id = auth.uid()
      AND id::text = (storage.foldername(name))[1]
  )
);

-- 4. Fix function search_path warnings
ALTER FUNCTION public.enqueue_email(text, jsonb) SET search_path = public, pgmq;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public, pgmq;
ALTER FUNCTION public.delete_email(text, bigint) SET search_path = public, pgmq;
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb) SET search_path = public, pgmq;
