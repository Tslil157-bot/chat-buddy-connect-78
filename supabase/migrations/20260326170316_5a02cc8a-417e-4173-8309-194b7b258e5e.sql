ALTER TABLE public.businesses
  ADD COLUMN chat_reopen_mode text NOT NULL DEFAULT 'every_visit',
  ADD COLUMN chat_reopen_delay_minutes integer NOT NULL DEFAULT 0;