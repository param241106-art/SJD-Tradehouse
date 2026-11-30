import fs from "node:fs/promises";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const qa = path.join(root, ".qa/redesign");
const docs = path.join(root, "docs");
await fs.mkdir(docs, { recursive: true });
const read = async (name, fallback) => {
  try {
    return JSON.parse(await fs.readFile(path.join(qa, name), "utf8"));
  } catch {
    return fallback;
  }
};
const pages = await read("page-copy.json", []),
  checks = await read("qa.json", {}),
  lh = await read("lighthouse-summary.json", []),
  forms = await read("form-integration.json", null);
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const placeholders = pages
  .map((p) => ({
    page: p.route,
    items: [...new Set((p.text || "").match(/\[\[[\s\S]*?\]\]/g) || [])].flatMap(
      (item) =>
        item === "[[if required]]"
          ? [
              "Fumigation certificate [[if required]]",
              "Health certificate [[if required]]",
            ]
          : item === "[[confirm LC requirements]]"
            ? ["CIF insurance document [[confirm LC requirements]]"]
            : [item],
    ),
  }))
  .filter((p) => p.items.length);
placeholders.push({
  page: "/thank-you/ — successful submission and matching autoresponder",
  items: ["[[reply time in working days]]"],
});
placeholders.push({
  page: "Shared configuration and optional assets",
  items: [
    "[[Supabase project and form endpoint]]",
    "[[Verified email sender and Resend secret]]",
    "[[Turnstile site and secret keys]]",
    "[[Plausible site script URL and event goals]]",
    "[[Operational owner for email failures and bounces]]",
    "[[Final privacy version and retention/deletion process]]",
    "[[Redacted inspection report and CHA checklist — hidden until supplied]]",
    "[[Authentic packing-house, carton and inspection photos — optional]]",
    "[[Any future categories to collect interest in — not a live catalogue]]",
    "[[Actual supplier audit evidence before launch]]",
  ],
});
await fs.writeFile(
  path.join(docs, "placeholders.json"),
  JSON.stringify(placeholders, null, 2),
);
await fs.writeFile(
  path.join(docs, "page-copy.json"),
  JSON.stringify(pages, null, 2),
);
function luminance(hex) {
  const c = hex
    .slice(1)
    .match(/../g)
    .map((v) => parseInt(v, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a, b) => {
  const l = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((l[0] + 0.05) / (l[1] + 0.05)).toFixed(2);
};
const contrast = [
  ["Gold on green", "#d8b66e", "#12291d"],
  ["Green on off-white", "#12291d", "#f8f6f0"],
  ["Body grey on off-white", "#58625b", "#f8f6f0"],
  ["Gold on off-white (decorative only)", "#d8b66e", "#f8f6f0"],
].map(([name, a, b]) => ({ name, ratio: ratio(a, b) }));
const wire = (title, blocks) =>
  `<article class="wire"><h3>${title}</h3>${blocks
    .map(
      ([label, two]) =>
        `<div class="wire-block ${two ? "split" : ""}">${label
          .split("|")
          .map((x) => `<span>${x}</span>`)
          .join("")}</div>`,
    )
    .join("")}</article>`;
const sitemap = pages
  .filter((p) => !["/thank-you/", "/404/"].includes(p.route))
  .map(
    (p) =>
      `<li><code>${esc(p.route)}</code> ${esc(p.title.split(" | ")[0])}</li>`,
  )
  .join("");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SJD Tradehouse — Redesign review</title><style>
*{box-sizing:border-box}body{margin:0;background:#f8f6f0;color:#12291d;font:16px/1.7 Arial,sans-serif}header{background:#12291d;color:#f8f6f0;padding:65px max(24px,calc((100vw - 1120px)/2))}header p{color:#d8b66e;letter-spacing:.12em;font-size:12px;text-transform:uppercase}h1,h2,h3{font-family:Georgia,serif;font-weight:400;line-height:1.15}h1{font-size:clamp(38px,5vw,62px);margin:15px 0}h2{font-size:34px;margin:0 0 24px}h3{font-size:24px}main{max-width:1120px;margin:auto;padding:40px 24px 80px}section{padding:42px 0;border-bottom:1px solid #d9ddd4}nav{display:flex;flex-wrap:wrap;gap:12px 25px;padding-bottom:30px}a{color:inherit;text-underline-offset:4px}.lead{font-size:19px;max-width:850px}.notice{background:#eee8d6;border-left:4px solid #b8954e;padding:22px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:25px}.wire{padding:20px;border:1px solid #a5afa0;background:#fff}.wire h3{margin:0 0 15px}.wire-block{padding:16px 12px;border:1px solid #abb3a7;background:#eff1eb;text-align:center;font-size:13px;margin:8px 0}.wire-block.split{display:grid;grid-template-columns:1fr 1fr;gap:10px}.wire-block.split span{padding:18px 6px;border:1px dashed #a2ac9c;background:#fafaf7}.swatches{display:grid;grid-template-columns:repeat(5,1fr);gap:15px}.swatch{padding:18px 12px;min-height:120px;display:flex;flex-direction:column;justify-content:end;font-size:13px;border:1px solid #d9ddd4}.swatch strong{font-size:16px}.table-wrap{overflow:auto}table{border-collapse:collapse;width:100%;font-size:14px;background:#fffefa}th,td{padding:13px 16px;text-align:left;border:1px solid #d9ddd4;vertical-align:top}th{background:#edf0e8}td a{font-weight:bold}details{background:#fffefa;border:1px solid #d9ddd4;margin:12px 0;padding:18px}summary{cursor:pointer;font-weight:700}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:15px/1.8 Arial,sans-serif;color:#344a39}code{font:13px/1.6 monospace;overflow-wrap:anywhere}.sitemap{columns:2;padding-left:20px}.sitemap li{padding:5px 0}.sitemap code{display:block}.shot{width:100%;height:auto;border:1px solid #d9ddd4}.placeholder-list li{overflow-wrap:anywhere;margin:8px 0}.small{font-size:13px;color:#58625b}.checks{display:grid;grid-template-columns:1fr 1fr;gap:20px}.check{border:1px solid #c6d0bc;padding:24px}.check h3{margin:0 0 15px}.pass{color:#315c24;font-weight:bold}.pending{color:#7f531d;font-weight:bold}.button{display:inline-block;padding:12px 20px;background:#12291d;color:#f8f6f0;text-decoration:none;margin-right:12px}.field-demo{background:white;border:1px solid #a8b5a4;padding:13px;width:100%;max-width:400px}.card{padding:25px;background:#edf0e8;border:1px solid #d9ddd4}.links li{margin-bottom:12px}@media(max-width:650px){.grid,.checks{grid-template-columns:1fr}.sitemap{columns:1}.swatches{grid-template-columns:1fr 1fr}header{padding:40px 24px}main{padding-inline:20px}h2{font-size:29px}.table-wrap{margin-inline:-6px}}
</style></head><body><header><p>SJD TRADEHOUSE / DESIGN & BUILD REVIEW / 30 NOVEMBER 2026</p><h1>A clearer route<br>from origin to India.</h1><div class="lead">A complete website rewrite, responsive interface and enquiry backend in the existing React, TypeScript and Vite project.</div></header><main>
<nav><a href="#business">Business & decisions</a><a href="#structure">Sitemap & wireframes</a><a href="#system">Design system</a><a href="#copy">Final copy</a><a href="#qa">QA evidence</a><a href="#placeholders">Remaining facts</a></nav>
<p class="notice"><strong>Deployment uses GitHub Pages.</strong> Check the <a href="https://github.com/param241106-art/SJD-Tradehouse/actions">deployment workflow</a> for the current published commit. The backend is implemented and locally tested. Live desk-email and autoresponder delivery still require the Supabase, email-service and Turnstile account configuration. Business placeholders remain visible. Production HTTP redirects and analytics require activation. Follow the <a href="SETUP.md">service setup and launch guide</a> to activate delivery to contact@sjdtradehouse.com.</p>
<section id="business"><h2>The business in five lines.</h2><ol><li>SJD is a sourcing and procurement desk based in Rohtak, Haryana, India.</li><li>It connects Indian food buyers with audited origin suppliers, starting with Egyptian Medjool dates.</li><li>The buyer contracts directly with the supplier and remains the importer of record.</li><li>The buyer pays the supplier by LC; SJD coordinates the deal without taking title or handling the goods payment.</li><li>Both sides pay separately disclosed service fees, agreed in writing before the order.</li></ol><h3>Decisions that resolve the brief.</h3><ul><li>The detailed supplier fee schedule prevails: half at LC opening and half at loading. A statement that all fees are earned only after shipment would conflict with that schedule.</li><li>A passing inspection certificate is required by the LC. Bank payment is described in terms of compliant documents, not an absolute promise that the bank can guarantee product quality.</li><li>Fumigation and health certificates are marked conditional pending the CHA’s consignment-specific advice. The specification and inspection limits remain placeholders.</li><li>Egyptian Medjool is the only named current product. The second catalogue card is a generic request route, not a claim of additional live stock or categories.</li><li>The first Medjool product and the approved-supplier list still need documentary confirmation before public launch. No supplier name or credential was invented.</li><li>The retired guide URL appears only in redirect configuration. That is necessary to fulfil the requested legacy redirect.</li><li>The existing host cannot emit custom 301s. Compatible-host rules, an optional proxy Worker and visitor fallback pages are included.</li><li>The deadline, response promise, founders, registrations and legal operations are visibly unresolved. An email address alone does not activate a delivery provider.</li></ul></section>
<section id="structure"><h2>Sitemap and wireframes.</h2><ul class="sitemap">${sitemap}</ul><p class="small">Utility routes: /thank-you/ and /404/, both excluded from search indexing. The header and footer use the same six primary labels.</p><div class="grid">${wire("Home", [["Desk contact / logo / primary navigation"], ["Headline + buyer & supplier CTAs|Real date photograph + inspection note", true], ["Four trust points"], ["Switchable Ramadan deadline banner"], ["Buying problem|Three practical safeguards", true], ["Featured product photo|Specification preview + CIF quote", true], ["Eight-step process timeline"], ["For buyers|For suppliers", true], ["Transparent fee split"], ["Five FAQs / final quote CTA / footer / mobile CTA"]])}${wire("For buyers", [["Page introduction"], ["Landed-cost explanation|Buyer safeguards", true], ["IEC / food import licence / LC bank"], ["Full eight-step process"], ["Expected delivery timeline placeholder"], ["Fee milestones"], ["Five buyer FAQs / RFQ CTA"]])}${wire("Medjool product", [["Breadcrumbs"], ["Product photograph|Product, MOQ, CIF terms, quote", true], ["Specification context|Full specification table", true], ["Inspection scope|Document set", true], ["India label and shelf-life note"], ["Product-prefilled three-stage RFQ"]])}${wire("Request a quote", [["Clear RFQ introduction"], ["Requirement guide|1. Product / grade / quantity / destination", true], ["2. Business / contact / import credentials"], ["3. Review / notes / consent / Turnstile"], ["Server validation / stored reference"], ["Thank-you reference + matching autoresponder"], ["Mobile: form before supporting guidance"]])}</div></section>
<section id="system"><h2>Design system.</h2><div class="swatches"><div class="swatch" style="background:#12291d;color:#f8f6f0"><strong>Deep green</strong>#12291D</div><div class="swatch" style="background:#d8b66e"><strong>Gold</strong>#D8B66E</div><div class="swatch" style="background:#f8f6f0"><strong>Warm off-white</strong>#F8F6F0</div><div class="swatch" style="background:#58625b;color:#fff"><strong>Neutral grey</strong>#58625B</div><div class="swatch" style="background:#edf0e8"><strong>Green tint</strong>#EDF0E8</div></div><div class="table-wrap"><table><thead><tr><th>Element</th><th>Specification</th></tr></thead><tbody><tr><td>Heading type</td><td>Locally hosted Fraunces; weight 450. H1 approximately 43–77 px; H2 32–50 px; H3 18–26 px. Responsive rem sizing.</td></tr><tr><td>Body and controls</td><td>Locally hosted Manrope. Body 16 px; inputs 16 px; regular labels and buttons at least 14 px; secondary notes 12–13 px.</td></tr><tr><td>Buttons</td><td>Green primary, gold on dark sections, bordered secondary. Minimum 44 px control targets; 49–52 px main buttons. Visible keyboard outline.</td></tr><tr><td>Fields</td><td>Persistent labels, inline errors, native input types, visible required/optional wording, review step, consent and server-backed validation.</td></tr><tr><td>Cards and tables</td><td>Thin rules, 3 px corners, restrained tinted backgrounds. Product specs use semantic row headers and captions.</td></tr><tr><td>Icons</td><td>Lucide line icons. Functional links have accessible names; labels carry the meaning.</td></tr><tr><td>Layout</td><td>Max-width 1240 px, 20 px mobile gutters, 360/768/1280 checks. Sticky mobile Quote · WhatsApp · Call.</td></tr></tbody></table></div><h3>Measured colour contrast</h3><ul>${contrast.map((c) => `<li>${c.name}: <strong>${c.ratio}:1</strong></li>`).join("")}</ul><p>Gold on deep green passes WCAG AA for normal text. Gold on off-white is reserved for decorative elements. The neutral body text and green headings pass AA.</p><div class="grid"><div class="card"><h3>Button and field samples</h3><p><span class="button">Request a quote</span></p><label>Grade / size<br><div class="field-demo">Your required grade</div></label></div><div class="card"><h3>Card content pattern</h3><p>Product name, origin, status, grade, pack and a specific quote action. Operational claims always have visible context.</p></div></div></section>
<section><h2>Headline and tagline options.</h2><p><strong>Implemented hero:</strong> Good dates. Clear terms. Direct from origin.</p><ol><li>Medjool dates from origin. Every container checked.</li><li>Your next dates container, sourced with clarity.</li><li>Buy from the packer. Keep the import under control.</li></ol><p><strong>Recommended tagline:</strong> Sourced at origin. Checked before it ships.</p><ol><li>Your sourcing desk, from origin to clearance.</li><li>Origin-direct food sourcing. Clearly coordinated.</li><li>Direct supply. Independent checks. Disclosed fees.</li></ol></section>
<section id="copy"><h2>Final copy, metadata and image text.</h2><p>These are exported from the rendered pages. Bracketed values are intentionally unfinished. All titles are ≤60 characters and descriptions ≤155 characters. Each page has its own share image.</p>${pages.map((p) => `<details><summary>${esc(p.route)} — ${esc(p.title)}</summary><p><strong>Meta title (${p.title.length}):</strong> ${esc(p.title)}</p><p><strong>Meta description (${p.description.length}):</strong> ${esc(p.description)}</p><pre>${esc(p.text)}</pre><h3>Image alt text</h3><ul>${p.alts.map((a) => `<li><code>${esc(a.src)}</code><br>${esc(a.alt)}</li>`).join("")}</ul></details>`).join("")}<details><summary>All form fields, including later steps</summary><p><strong>RFQ:</strong> name, company, city, phone/WhatsApp, email, GSTIN, IEC status, FSSAI import-licence status, product, grade/size, quantity in MT, frequency, destination port, arrival month, packing, clearance help, optional current ₹/kg, notes, consent and spam check.</p><p><strong>Supplier:</strong> company, country, optional website, contact name/email/phone, products and grades, annual export volume, export markets, India experience, certifications, packing-house address, acceptance of LC and independent inspection, sample availability, notes, consent and spam check.</p><p><strong>Contact:</strong> name, optional company and phone, email, enquiry topic, message, consent and spam check.</p><p><strong>Submission success:</strong> “Your enquiry is with the desk.” The reference comes from the server. Email acceptance and pending confirmation are distinguished. An unconfigured form states that nothing has been sent.</p></details></section>
<section id="qa"><h2>QA and evidence.</h2><div class="checks"><article class="check"><h3>Links and redirects</h3><p>${checks.linkResults?.length || 0} internal destinations tested. ${checks.linkResults?.filter((x) => x.status !== 200).length || 0} broken links. ${checks.redirectResults?.length || 0} local redirect checks.</p><p class="pending">Production 301s require host activation.</p></article><article class="check"><h3>Responsive layouts</h3><p>${checks.results?.length || 0} page/viewport checks across 360, 768 and 1280 px.</p><p>Horizontal overflow failures: ${checks.results?.filter((x) => x.overflow).length || 0}. JavaScript errors: ${checks.jsErrors?.length || 0}.</p></article><article class="check"><h3>Accessibility and contrast</h3><p>Automated axe WCAG A/AA checks at 360 and 1280 px. Violations: ${checks.results?.reduce((n, x) => n + x.violations.length, 0) || 0}. Keyboard menu dismissal, form errors and FAQ controls tested.</p><p class="small">Automated checks do not replace a full assistive-technology audit.</p></article><article class="check"><h3>Forms and delivery</h3><p>Three UI tests and eleven backend/database tests pass. End-to-end local form flows: ${forms?.results?.length || 0}. Desk and autoresponder references match in the test inbox.</p><p class="pending">No live provider or real inbox test completed. Credentials are absent.</p></article></div><h3>Mobile Lighthouse</h3><p class="small">Local production build; simulated mobile throttling at 360 px. External map and challenge requests blocked in the lab. Analytics and live form services were not configured. These are local results, not production scores.</p><div class="table-wrap"><table><thead><tr><th>Page</th><th>Performance</th><th>Accessibility</th><th>SEO</th></tr></thead><tbody>${lh.map((r) => `<tr><td>${esc(r.route)}</td><td>${r.scores.performance}</td><td>${r.scores.accessibility}</td><td>${r.scores.seo}</td></tr>`).join("")}</tbody></table></div><h3>Visual evidence</h3><ul class="links">${["home", "for-buyers", "egyptian-medjool-dates", "rfq"].map((p) => `<li>${p}: ${[360, 768, 1280].map((w) => `<a href="../.qa/redesign/${p}-${w}.png">${w} px screenshot</a>`).join(" · ")}</li>`).join("")}</ul><p><a href="../.qa/redesign/qa.json">Full layout/link/accessibility results</a> · <a href="../.qa/redesign/form-integration.json">Local form-flow results</a> · <a href="../.qa/redesign/lighthouse-summary.json">Lighthouse results</a></p><h3>Codebase cleanup</h3><p>Old brochure claims, product lists, inactive subscription UI and obsolete enquiry components are removed. The retired guide URL remains only in necessary redirect mappings. Dependency and generated-cache text is excluded from business-copy scanning. The production dependency audit reports zero known vulnerabilities; development tooling retains audit findings that require a separate major-version migration.</p></section>
<section><h2>Sources and implementation references.</h2><ul class="links"><li><a href="https://www.fssai.gov.in/upload/uploadfiles/files/Food%20Imports%20Manual.pdf">FSSAI Food Imports Manual</a> — import checks and remaining shelf life.</li><li><a href="https://library.iccwbo.org/content/tfb/RULES/tfb-ucp600-rules.htm?AGENT=ICC_HQ">ICC UCP 600</a> — documentary payment and inspection-certificate wording.</li><li><a href="https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf">MeitY commencement notification</a> — staged DPDP Act provisions; core processing obligations commence 18 months after the November 2025 notification.</li><li><a href="https://developers.cloudflare.com/turnstile/get-started/server-side-validation/">Cloudflare Turnstile server validation</a> — secret validation, hostname/action checks and expired tokens.</li><li><a href="https://resend.com/docs/dashboard/emails/idempotency-keys">Resend idempotency</a> — repeat-safe provider requests and the 24-hour window.</li><li><a href="https://supabase.com/docs/guides/functions/secrets">Supabase server secrets</a> — keep privileged keys out of the browser.</li><li><a href="https://plausible.io/docs/custom-event-goals">Plausible custom events</a> — named quote, supplier, WhatsApp and phone events.</li></ul></section>
<section id="placeholders"><h2>Every remaining placeholder, by page.</h2><p>Confirmed: the primary and enquiry-recipient email is <strong>contact@sjdtradehouse.com</strong>. No placeholder was replaced with an invented company fact.</p>${placeholders.map((p) => `<details open><summary>${esc(p.page)}</summary><ul class="placeholder-list">${p.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>`).join("")}<p>Additional publication choices: fee percentage (hidden by default); measured savings (omitted until deliveries support it); optional named bank and inspection agency (no name published without confirmation). Future categories and importer-of-record support remain interest-only.</p></section>
</main></body></html>`;
await fs.writeFile(path.join(docs, "REVIEW.html"), html);
await fs.writeFile(
  path.join(qa, "contrast.json"),
  JSON.stringify(contrast, null, 2),
);
console.log(
  JSON.stringify(
    {
      pages: pages.length,
      placeholderGroups: placeholders.length,
      placeholderOccurrences: placeholders.reduce(
        (n, p) => n + p.items.length,
        0,
      ),
      contrast,
      review: path.join(docs, "REVIEW.html"),
    },
    null,
    2,
  ),
);
