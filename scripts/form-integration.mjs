// Local end-to-end test. Real browser + real PostgreSQL engine; external email
// and challenge providers are test doubles. Never sends a real email.
import { createServer as httpServer } from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { createServer as viteServer } from "vite";
import puppeteer from "puppeteer";
import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import { makeHandler } from "../supabase/functions/_shared/handler.ts";

const root = path.resolve(import.meta.dirname, "..");
const db = new PGlite();
await db.exec(
  "CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role;",
);
for (const file of [
  "20260728082304_create_avantspecs_tables.sql",
  "20261129090000_secure_sourcing_enquiries.sql",
])
  await db.exec(
    await fs.readFile(path.join(root, "supabase/migrations", file), "utf8"),
  );
const inbox = [];
const origin = "http://127.0.0.1:4179";
const env = {
  SUPABASE_URL: "https://test-db.invalid",
  SUPABASE_SERVICE_ROLE_KEY: "test-service",
  RESEND_API_KEY: "test-mail",
  RESEND_FROM_EMAIL: "SJD <test@example.com>",
  ENQUIRY_TO_EMAIL: "contact@sjdtradehouse.com",
  TURNSTILE_SECRET_KEY: "test-key",
  ALLOWED_ORIGINS: origin,
  REPLY_TIME: "[[agreed response time]]",
  RATE_LIMIT_SALT: "local-test",
};
const handler = makeHandler({
  env: (k) => env[k],
  fetch: async (url, init) => {
    const body = JSON.parse(init.body || "{}");
    if (url.includes("siteverify"))
      return Response.json({
        success: true,
        action: body.response.replace("local-test-", ""),
        hostname: "127.0.0.1",
      });
    if (url.includes("/rpc/")) {
      const r = await db.query(
        "SELECT reserve_sjd_enquiry($1,$2,$3,$4,$5,$6,$7) AS result",
        [
          body.p_kind,
          body.p_key,
          JSON.stringify(body.p_payload),
          body.p_hash,
          body.p_rate_key,
          body.p_email_key,
          body.p_origin,
        ],
      );
      return Response.json(r.rows[0].result);
    }
    if (url.includes("/sjd_enquiries?")) {
      const key = new URL(url).searchParams
        .get("idempotency_key")
        .replace("eq.", "");
      for (const [field, value] of Object.entries(body)) {
        assert.ok(
          ["mail_payload", "email_status", "mail_attempted_at"].includes(field),
        );
        await db.query(
          `UPDATE sjd_enquiries SET ${field}=$1 WHERE idempotency_key=$2`,
          [field === "mail_payload" ? JSON.stringify(value) : value, key],
        );
      }
      return new Response(null, { status: 204 });
    }
    if (url.includes("resend")) {
      inbox.push(...body);
      return Response.json({
        data: body.map((_, i) => ({ id: "test-" + inbox.length + "-" + i })),
      });
    }
    throw Error("Unexpected request");
  },
});
const api = httpServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  const request = new Request("http://127.0.0.1/submit", {
    method: req.method,
    headers: req.headers,
    ...(req.method === "POST" ? { body } : {}),
  });
  const response = await handler(request);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(await response.text());
});
await new Promise((r) => api.listen(0, "127.0.0.1", r));
process.env.VITE_FORM_ENDPOINT = `http://127.0.0.1:${api.address().port}/submit`;
process.env.VITE_TURNSTILE_SITE_KEY = "local-test-only";
const vite = await viteServer({
  root,
  server: { host: "127.0.0.1", port: 4179, strictPort: true },
  logLevel: "error",
});
await vite.listen();
const browser = await puppeteer.launch({ headless: true });
const results = [];
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800 });
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    if (req.url().startsWith("https://challenges.cloudflare.com/turnstile/"))
      return req.respond({
        status: 200,
        contentType: "application/javascript",
        body: 'window.turnstile={render:function(el,o){window._challenge=o;setTimeout(function(){o.callback("local-test-"+o.action)},5);return "local"},remove:function(){},reset:function(){window._challenge.callback("local-test-"+window._challenge.action)}};',
      });
    if (
      req.url().startsWith("http://127.0.0.1:") ||
      req.url().startsWith("data:")
    )
      return req.continue();
    return req.abort();
  });
  const fill = async (id, value) => {
    const selector = "#" + id;
    const type = await page.$eval(selector, (e) => e.tagName);
    if (type === "SELECT") await page.select(selector, value);
    else
      await page.$eval(
        selector,
        (e, v) => {
          const set = Object.getOwnPropertyDescriptor(
            e.tagName === "TEXTAREA"
              ? HTMLTextAreaElement.prototype
              : HTMLInputElement.prototype,
            "value",
          ).set;
          set.call(e, v);
          e.dispatchEvent(new Event("input", { bubbles: true }));
          e.dispatchEvent(new Event("change", { bubbles: true }));
        },
        value,
      );
  };
  const clickNext = async () => {
    await page.click('form button[type="submit"]');
    await new Promise((r) => setTimeout(r, 120));
  };
  for (const kind of ["rfq", "supplier", "contact"]) {
    await page.goto(
      origin +
        (kind === "rfq"
          ? "/rfq/"
          : kind === "supplier"
            ? "/suppliers/apply/"
            : "/contact/"),
      { waitUntil: "networkidle0" },
    );
    if (kind === "rfq") {
      for (const [k, v] of Object.entries({
        grade: "Large",
        quantity: "20",
        frequency: "Monthly",
        port: "Mundra",
        arrivalMonth: "2027-01",
        packing: "5 kg",
        clearance: "Yes",
      }))
        await fill("rfq-" + k, v);
      await clickNext();
      for (const [k, v] of Object.entries({
        name: "Local QA Buyer",
        company: "Test Company",
        city: "Rohtak",
        phone: "+919999999999",
        email: "buyer@example.com",
        gstin: "06ABCDE1234F1Z5",
        iec: "Have",
        fssai: "Have",
      }))
        await fill("rfq-" + k, v);
      await clickNext();
    } else if (kind === "supplier") {
      for (const [k, v] of Object.entries({
        company: "Test Packer",
        country: "Egypt",
        name: "Local QA Supplier",
        email: "supplier@example.com",
        phone: "+201000000000",
        packingAddress: "Test packing location",
      }))
        await fill("supplier-" + k, v);
      await clickNext();
      for (const [k, v] of Object.entries({
        products: "Medjool dates, Large",
        annualVolume: "100",
        markets: "India",
        indiaExperience: "Yes",
        certifications: "None",
        acceptsLC: "Yes",
        acceptsInspection: "Yes",
        samples: "Available",
      }))
        await fill("supplier-" + k, v);
      await clickNext();
    } else
      for (const [k, v] of Object.entries({
        name: "Local QA Contact",
        email: "contact@example.com",
        message: "Test general enquiry",
      }))
        await fill("contact-" + k, v);
    await page.click("#" + kind + "-consent");
    await new Promise((r) => setTimeout(r, 100));
    await Promise.all([
      page.waitForNavigation({ waitUntil: "networkidle0" }),
      page.click('form button[type="submit"]'),
    ]);
    assert.ok(page.url().includes("/thank-you/"));
    const reference = await page.$eval(
      ".reference-number",
      (el) => el.textContent,
    );
    const row = (
      await db.query(
        "SELECT reference,email_status FROM sjd_enquiries WHERE kind=$1",
        [kind],
      )
    ).rows[0];
    assert.equal(reference, row.reference);
    assert.equal(row.email_status, "sent");
    const matching = inbox.filter((e) => e.subject.includes(reference));
    assert.equal(matching.length, 2);
    results.push({
      kind,
      reference,
      stored: true,
      deskAndConfirmationMatch: true,
    });
  }
  await fs.writeFile(
    path.join(root, ".qa/redesign/form-integration.json"),
    JSON.stringify(
      { mode: "Local test providers; no real email sent", results },
      null,
      2,
    ),
  );
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
  await vite.close();
  await new Promise((r) => api.close(r));
  await db.close();
}
