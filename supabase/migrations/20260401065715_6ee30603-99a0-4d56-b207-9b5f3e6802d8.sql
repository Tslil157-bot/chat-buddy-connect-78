ALTER TABLE public.businesses
  ADD COLUMN crm_webhook_url text NOT NULL DEFAULT '',
  ADD COLUMN crm_google_sheets_url text NOT NULL DEFAULT '';