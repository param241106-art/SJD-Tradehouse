# Activate SJD enquiry forms

The website and backend code are implemented. As requested, service-account setup is left as instructions. The confirmed destination is **contact@sjdtradehouse.com**. No real enquiry emails were sent during testing.

## 1. Create the services

Create a Supabase project for the enquiry database and Edge Functions. Record its project reference and project URL. Choose the storage region and record it in the website privacy policy.

In Resend, add a domain you control, then add the DNS records Resend displays in your DNS provider. Wait until the domain is verified. Create a sending API key and choose a verified sender, for example the already confirmed contact address if you verify the root domain. Resend domain verification is required for delivery to arbitrary recipients. [Resend domain setup](https://resend.com/docs/dashboard/domains/introduction).

Create a managed Cloudflare Turnstile widget with these allowed hostnames:

- `sjdtradehouse.com`
- `www.sjdtradehouse.com`

Save its public site key and private secret. The site already implements the widget and server validation. Turnstile can be used with the existing host without moving the website to Cloudflare. [Turnstile setup](https://developers.cloudflare.com/turnstile/get-started/).

## 2. Apply the database and deploy the functions

From the SJD-Tradehouse checkout, sign in and link the intended project. Substitute your project reference for the angle-bracket value:

```sh
npx supabase login
npx supabase link --project-ref <YOUR_PROJECT_REF>
npx supabase db push
npx supabase functions deploy submit-enquiry
npx supabase functions deploy retry-enquiry-emails
```

The migrations create the enquiry tables, private reference counters and rate limiter. Existing historical tables are retained. The new form table is `public.sjd_enquiries`; public roles cannot read or write it directly. [Supabase deployment documentation](https://supabase.com/docs/guides/functions/deploy).

The functions have JWT verification disabled in `supabase/config.toml` because they implement their own request checks. The public form checks Turnstile and the origin; the retry function requires the dedicated private `RETRY_AUTH_TOKEN` bearer credential. An unauthenticated retry call is rejected.

## 3. Set server secrets

In Supabase, open the project's Edge Function Secrets and set the following. The server key and project URL are supplied by Supabase; do not expose them in frontend variables.

| Name | Value |
| --- | --- |
| `RESEND_API_KEY` | Your private Resend sending key |
| `RESEND_FROM_EMAIL` | Verified sender, in `SJD TRADEHOUSE <address>` format |
| `ENQUIRY_TO_EMAIL` | `contact@sjdtradehouse.com` |
| `TURNSTILE_SECRET_KEY` | Private Turnstile secret |
| `ALLOWED_ORIGINS` | `https://sjdtradehouse.com,https://www.sjdtradehouse.com` |
| `REPLY_TIME` | The actual agreed response promise |
| `RATE_LIMIT_SALT` | A long random value used to hash IP identifiers |
| `RETRY_AUTH_TOKEN` | A separate long random token for the scheduled email retry |

Alternatively, copy `supabase/functions/.env.example` to the ignored file `supabase/functions/.env`, fill it locally, and run:

```sh
npx supabase secrets set --env-file supabase/functions/.env
```

Keep the service-role key, email key and Turnstile secret out of `VITE_` variables and Git. [Supabase secrets documentation](https://supabase.com/docs/guides/functions/secrets).

Use the same response promise in `company.responseTime` in `src/data/content.ts`; the website and autoresponder should agree. Complete the final privacy version in the database migration before a new production installation, or add a migration to change its default if already installed.

## 4. Enable email retries

Enable Supabase Cron and `pg_net`. In Supabase Vault, store these two named secrets:

- `sjd_project_url`: the project URL, without a trailing slash.
- `sjd_retry_token`: the same dedicated value as `RETRY_AUTH_TOKEN` in the function secrets.

Run `supabase/setup-email-retry.sql` once in the SQL Editor. It schedules the protected retry function every five minutes. If you rerun it, first remove the existing job by its name; do not create duplicate schedules. [Supabase scheduled functions](https://supabase.com/docs/guides/functions/schedule-functions).

The retry keeps the same email body and provider idempotency key. It can also rebuild a batch if the original request saved the enquiry but could not save the email payload. It only retries records less than 23 hours old, keeping within the provider's 24-hour duplicate-protection window. Older pending records need a manual comparison with the email provider log before a resend.

Choose the desk operator who will monitor pending enquiries and email bounces. For a read-only pending check in the Supabase SQL Editor:

```sql
select reference, kind, created_at, mail_attempted_at
from public.sjd_enquiries
where email_status = 'pending'
order by created_at;
```

## 5. Configure the website build

In the GitHub repository, add these **Actions secrets**:

| Name | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | Your project URL |
| `VITE_TURNSTILE_SITE_KEY` | The public Turnstile site key |

The endpoint is derived as `<project URL>/functions/v1/submit-enquiry`. Use `VITE_FORM_ENDPOINT` only if you deliberately use a different endpoint. No Supabase browser key is needed by this implementation.

For local configuration, copy `.env.example` to `.env.local` and set the public values. For an actual local-to-hosted form test, both the Turnstile widget and `ALLOWED_ORIGINS` must allow the test origin; remove temporary origins after testing.

If using Plausible, create the site and add its exact script URL as the **Actions variable** `VITE_PLAUSIBLE_SCRIPT_URL`. Create these event goals:

- `RFQ Submission`
- `Supplier Submission`
- `Contact Submission`
- `WhatsApp Click`
- `Phone Click`

Check the events in the live analytics account after deployment. Without a script URL, no analytics script is loaded.

## 6. Complete content and publish

Use `docs/REVIEW.html` and `docs/placeholders.json` to fill the remaining business details, product specifications, supplier audit evidence and legal operations. Attach actual proof documents only when available. Switch the seasonal banner off if the order window is not active.

Run:

```sh
npm ci
npm run typecheck
npm test
npm run test:backend
npm run build
```

The GitHub Pages workflow publishes on a push to `main` and reads the public form configuration. Check the latest successful deployment in GitHub Actions, then verify the live website and form delivery after configuring these services.

For true HTTP 301 redirects, activate the provided `_redirects` on a supporting host, the Apache `.htaccess`, or the optional `scripts/redirect-worker.mjs` proxy. GitHub Pages alone serves the visitor fallback pages but cannot provide these custom 301 responses.

## 7. Verify real delivery

Submit an RFQ, a supplier application and a general contact enquiry using email inboxes you control.

For each submission, verify:

1. The thank-you page displays the server reference.
2. A corresponding record appears in `sjd_enquiries`.
3. `contact@sjdtradehouse.com` receives the desk email.
4. The sender receives the autoresponder with the same reference.
5. The email provider reports delivery; check spam folders and bounce events.
6. The appropriate Plausible event appears, if configured.

The local tests already cover these flows with a real local PostgreSQL engine and simulated external services. Live delivery and analytics remain to be tested after account setup.
