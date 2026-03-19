ALTER TABLE public.leads 
ADD COLUMN trigger_type text NOT NULL DEFAULT 'chat',
ADD COLUMN time_on_page_seconds integer;