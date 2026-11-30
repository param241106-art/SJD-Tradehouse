-- Run once after enabling Cron and pg_net and creating the two Vault secrets
-- documented in docs/SETUP.md. Secrets are read from Vault, never embedded here.
select cron.schedule(
  'sjd-enquiry-email-retry',
  '*/5 * * * *',
  $job$
    select net.http_post(
      url := (select decrypted_secret from vault.decrypted_secrets where name = 'sjd_project_url')
        || '/functions/v1/retry-enquiry-emails',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' ||
          (select decrypted_secret from vault.decrypted_secrets where name = 'sjd_retry_token')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 60000
    );
  $job$
);
