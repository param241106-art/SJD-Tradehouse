# SJD TRADEHOUSE

Responsive sourcing and procurement website, rebuilt in the existing React 18 / TypeScript / Vite stack. The buyer contracts with the origin supplier, remains importer of record, and pays the supplier directly by letter of credit. SJD coordinates the deal and earns disclosed fees from both sides.

## Run and verify

Use Node 24 and `npm ci`.

```sh
npm run dev
npm run typecheck
npm test
npm run test:backend
npm run build
npm run preview
node scripts/qa.mjs
node scripts/lighthouse.mjs
```

`npm run build` produces prerendered HTML for 16 routes in `dist`, with page-specific metadata, social images, structured data and a sitemap. `npm run preview` serves the build at port 4173 and exercises the provided redirect rules. Lighthouse reports are local mobile lab results, not production or field data.

The design, sitemap, four wireframes, page copy, metadata, image descriptions, test results and remaining facts are collected in `docs/REVIEW.html`. Unconfirmed facts remain visibly bracketed. Complete them before public launch.

## Activate submissions

The user confirmed that Supabase and Resend are not set up and requested instructions. Follow the complete guide in [docs/SETUP.md](docs/SETUP.md), including the scheduled retry and real-inbox acceptance test.

No backend credentials are included. Forms are deliberately honest when unconfigured: they show that nothing has been sent and offer the confirmed contact email. A local email draft is never counted as a successful submission.

1. Use the intended Supabase project. Apply the existing migrations in order, then `20261129090000_secure_sourcing_enquiries.sql`. The new migration retains previous enquiry records, removes old public insert policies, and creates the protected `sjd_enquiries` table and atomic reference allocator.
2. Create a Resend sending domain for SJD and verify its DNS. Set a verified `RESEND_FROM_EMAIL`. The recipient is `contact@sjdtradehouse.com`, confirmed by the user.
3. Create a Cloudflare Turnstile widget for both SJD hostnames. Put the public key in `VITE_TURNSTILE_SITE_KEY`. Store the secret only in the server environment.
4. Set the server secrets listed in `supabase/functions/.env.example`. Set `REPLY_TIME` to an agreed promise such as “two working days”; this is not presumed. Use a long random `RATE_LIMIT_SALT`. Supabase supplies the server database URL and service-role key.
5. Deploy `submit-enquiry`. Its JWT verification is disabled because it is a public form endpoint; the function itself enforces origin checks, Turnstile, hostname/action verification, input validation, honeypot, consent and database rate limiting. No service-role credential is exposed to the browser.
6. Deploy `retry-enquiry-emails` and schedule an authenticated POST every five minutes using the dedicated `RETRY_AUTH_TOKEN`. The function resends a stored, unchanged batch with its original provider idempotency key. Review pending records older than 23 hours manually against the provider log before any resend. Alert the responsible desk operator on pending records and delivery bounces; this operational alert destination is still to be confirmed.
7. Set `VITE_SUPABASE_URL` (or `VITE_FORM_ENDPOINT`) and `VITE_TURNSTILE_SITE_KEY` in the build environment. The GitHub Pages workflow reads the corresponding repository secrets. For an alternate endpoint also set the workflow's `VITE_FORM_ENDPOINT` secret.
8. Rebuild. Submit one real RFQ and supplier application using inboxes you control. Verify the stored row, desk email, recipient confirmation and matching thank-you reference. Provider acceptance is not proof of inbox delivery; inspect delivery/bounce events. This final live test has not been performed without the account connection.

Reference formats are `SJD-RFQ-YYYY-####`, `SJD-SUP-YYYY-####`, and `SJD-CON-YYYY-####`. Counters are per type/year in India time and fail safely at 9,999 rather than violate the format. The public endpoint returns no enquiry details. Retries with the same key and body reuse the stored reference; a changed body needs a new key. Rate limit: ten new enquiries per IP and email per hour. The IP identifier is salted and hashed.

Email-provider failure after persistence returns HTTP 202 with `emailStatus: pending`; the thank-you page states that the enquiry is saved and email is pending. No successful receipt is generated when persistence fails. Stored email bodies may contain personal data and must follow the final retention policy.

## Analytics

Set `VITE_PLAUSIBLE_SCRIPT_URL` to the exact script URL supplied by the chosen Plausible site settings. Without it, no analytics script loads. Configure goals `RFQ Submission`, `Supplier Submission`, `Contact Submission`, `WhatsApp Click`, and `Phone Click`. Events contain only page paths, never form data. A submission event fires after a real successful API response. The analytics account and live event collection remain unverified.

## Content switches and assets

- `src/data/content.ts`: company contact, seasonal campaign, product specs, FAQ, metadata and process content.
- `campaign.enabled`: turns the Ramadan banner off; its automatic expiry is 8 February 2027. The actual order deadline remains a placeholder.
- `proof.inspectionReport` and `proof.chaChecklist`: both must contain actual redacted file URLs before the proof section appears.
- `src/pages/ContentPages.tsx`: inner-page content and the extensible product record/category list.
- `src/lib/facts.ts`: unconfirmed facts stay in the source as `[[placeholders]]`. Marketing pages show neutral fallback wording such as “Agreed per order” until a real value replaces the placeholder; sentences that depend on a missing fact are left out. Privacy and Terms still show their placeholders on purpose. The full list remains in `docs/placeholders.json`.
- The existing gold monogram and date photograph are retained. `public/images/sjd-monogram*.webp` is a transparent cut-out of the monogram, made from `docs/brand/sjd-tradehouse-logo-original.jpg`. The port photograph is explicitly illustrative. `Karnak_Date_Palms*.webp` is Félix Teynard’s 1851–52 photograph of date palms at Karnak, Egypt (public domain; Getty Open Content / Library of Congress), used as atmosphere with an on-page credit, never as a supplier photo. No supplier facility, inspection or staff photo is fabricated. Genuine packing/inspection photos can be added when available.

## Design system

- Colours, type and spacing live as tokens on `:root` in `src/index.css`: deep forest, brushed gold and ivory. Text colour pairs meet WCAG AA.
- Type is self-hosted (OFL): Cormorant Garamond for display, Manrope for reading. The fonts are preloaded in `index.html`.
- Signature details: the arched photo frame, the rotating tagline seal, the logo’s four-point star as an ornament, gold hairlines, and italic gold second lines in headlines (`Headline` in `src/components/UI.tsx` italicises a title’s last sentence).
- Motion is CSS only: entrance animations and scroll-linked reveals (`.reveal`, in browsers that support scroll-driven animation). Everything is static under `prefers-reduced-motion`, and `scripts/qa.mjs` audits that settled state.
- No numeric goods price, savings figure, fee percentage, customer endorsement or unverified credential is published.

## Hosting and redirects

The production host is GitHub Pages at https://sjdtradehouse.com. The `Deploy to GitHub Pages` workflow builds and publishes every push to `main`. Check the workflow run for the published commit and deployment result.

GitHub Pages does not support custom HTTP 301 rules. Its generated route fallback files navigate visitors, but are not HTTP 301 responses. The build includes `_redirects` for a compatible static host and `.htaccess` for Apache. `scripts/redirect-worker.mjs` can run at a Cloudflare proxy in front of the existing host to provide real 301s. These need activation on the actual host; local 301 tests do not verify production behaviour.

Old product routes go to `/products/`, with the Medjool route preserved at its new product URL. Old process pages and the retired guide redirect to `/how-it-works/`. The retired guide's URL is kept only as a redirect source, because dropping that string would make the explicitly requested redirect impossible.

## Before public launch

Complete the grouped placeholders in `docs/REVIEW.html`, confirm supplier audit evidence and the operational inspection process, connect and test the real backend, enable server redirects, and complete the privacy/terms details. The privacy wording recognises staged commencement of India's data-protection law and still needs the actual retention, grievance, processor-region and legal-entity facts.

Historical database migrations retain their filenames to avoid breaking an existing migration history. Previous catalogue and brochure components were removed; the Git history retains the originals.
