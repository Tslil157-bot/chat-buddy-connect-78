-- Schedule check-trial-expiry daily at 09:00 UTC
SELECT cron.schedule(
  'check-trial-expiry-daily',
  '0 9 * * *',
  $$
  SELECT net.http_post(
    url := 'https://uqmeorbrgeoltyzozcxo.supabase.co/functions/v1/check-trial-expiry',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVxbWVvcmJyZ2VvbHR5em96Y3hvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzNTY5NTYsImV4cCI6MjA4ODkzMjk1Nn0.MnqTLba5SsS5aygLqdeNgoKTkfgHh90h9i9JXB7-r3k'
    ),
    body := jsonb_build_object('trigger', 'cron', 'time', now())
  );
  $$
);

-- Schedule process-email-queue every minute
SELECT cron.schedule(
  'process-email-queue-every-minute',
  '* * * * *',
  $$
  SELECT net.http_post(
    url := 'https://uqmeorbrgeoltyzozcxo.supabase.co/functions/v1/process-email-queue',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVxbWVvcmJyZ2VvbHR5em96Y3hvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzM1Njk1NiwiZXhwIjoyMDg4OTMyOTU2fQ.PLACEHOLDER_REPLACE_VIA_VAULT'
    ),
    body := jsonb_build_object('trigger', 'cron')
  );
  $$
);