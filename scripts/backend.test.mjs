import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import {
  makeHandler,
  emailBatch,
} from "../supabase/functions/_shared/handler.ts";
import { validateSubmission } from "../supabase/functions/_shared/schema.ts";

test("retry worker recovers a stored enquiry with a missing email batch", async () => {
  const originalDeno = globalThis.Deno;
  const originalFetch = globalThis.fetch;
  let retry;
  const calls = [];
  globalThis.Deno = {
    env: { get: (k) => settings[k] },
    serve: (handler) => {
      retry = handler;
    },
  };
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url, init });
    if (init.method === "PATCH") return new Response(null, { status: 204 });
    if (url.includes("resend"))
      return Response.json({ data: [{ id: "desk" }, { id: "confirmation" }] });
    return Response.json([
      {
        id: "row-id",
        idempotency_key: key,
        kind: "rfq",
        payload: data,
        reference: "SJD-RFQ-2026-0001",
        mail_payload: [],
      },
    ]);
  };
  try {
    await import("../supabase/functions/retry-enquiry-emails/index.ts");
    assert.equal(
      (await retry(new Request("https://test.invalid", { method: "POST" })))
        .status,
      401,
    );
    const result = await retry(
      new Request("https://test.invalid", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + settings.RETRY_AUTH_TOKEN,
        },
      }),
    );
    assert.deepEqual(await result.json(), { examined: 1, accepted: 1 });
    const prepared = JSON.parse(
      calls.find((x) => x.init.method === "PATCH").init.body,
    );
    assert.equal(prepared.mail_payload.length, 2);
    const sent = calls.find((x) => x.url.includes("resend"));
    assert.equal(sent.init.headers["Idempotency-Key"], "sjd/" + key);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalDeno === undefined) delete globalThis.Deno;
    else globalThis.Deno = originalDeno;
  }
});
const key = "12345678-1234-4234-8234-123456789012";
const data = {
  product: "Egyptian Medjool dates",
  grade: "Large",
  quantity: "20",
  frequency: "Monthly",
  port: "Mundra",
  arrivalMonth: "2027-01",
  packing: "5 kg cartons",
  clearance: "Yes",
  currentPrice: "",
  name: "Test Buyer",
  company: "Test Company",
  city: "Rohtak",
  phone: "+919999999999",
  email: "test@example.com",
  gstin: "06ABCDE1234F1Z5",
  iec: "Have",
  fssai: "Have",
  notes: "",
};
const payload = (extra = {}) => ({
  kind: "rfq",
  data,
  consent: true,
  website: "",
  turnstileToken: "test-token",
  idempotencyKey: key,
  ...extra,
});
const settings = {
  SUPABASE_URL: "https://db.example",
  SUPABASE_SERVICE_ROLE_KEY: "test-server-key",
  RESEND_API_KEY: "test-mail-key",
  RESEND_FROM_EMAIL: "SJD <desk@example.com>",
  ENQUIRY_TO_EMAIL: "contact@sjdtradehouse.com",
  TURNSTILE_SECRET_KEY: "test-turnstile",
  ALLOWED_ORIGINS: "https://sjdtradehouse.com",
  REPLY_TIME: "two working days",
  RATE_LIMIT_SALT: "test-salt",
  RETRY_AUTH_TOKEN: "test-retry-token",
};
const request = (body = payload(), origin = "https://sjdtradehouse.com") =>
  new Request("https://db.example/functions/v1/submit-enquiry", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
function harness(options = {}) {
  const calls = [];
  const handler = makeHandler({
    env: (k) => settings[k],
    fetch: async (url, init) => {
      calls.push({ url, init });
      if (url.includes("siteverify"))
        return Response.json({
          success: true,
          action: "rfq",
          hostname: options.host || "sjdtradehouse.com",
        });
      if (url.includes("/rpc/"))
        return options.databaseFailure
          ? Response.json({ message: "failed" }, { status: 500 })
          : Response.json({
              reference: "SJD-RFQ-2026-0001",
              email_status: options.alreadySent ? "sent" : "pending",
              created_at: new Date().toISOString(),
              mail_payload: [],
            });
      if (url.includes("resend"))
        return Response.json(
          options.emailFailure
            ? { error: "provider unavailable" }
            : { data: [{ id: "desk" }, { id: "buyer" }] },
          { status: options.emailFailure ? 503 : 200 },
        );
      return new Response(null, { status: 204 });
    },
  });
  return { handler, calls };
}
test("RFQ validates required data and strips unknown fields", () => {
  const result = validateSubmission(
    payload({ data: { ...data, admin: true } }),
  );
  assert.equal(result.kind, "rfq");
  assert.equal("admin" in result.data, false);
  assert.ok(
    "error" in
      validateSubmission(payload({ data: { ...data, quantity: "1" } })),
  );
  assert.ok("error" in validateSubmission(payload({ consent: false })));
  assert.ok("error" in validateSubmission(payload({ website: "spam" })));
  assert.ok(
    "error" in
      validateSubmission(
        payload({ data: { ...data, email: "x\r\nBCC:evil@host.com" } }),
      ),
  );
});
test("stores enquiry and sends desk + autoresponder with matching reference", async () => {
  const { handler, calls } = harness();
  const response = await handler(request());
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.reference, "SJD-RFQ-2026-0001");
  assert.equal(result.emailStatus, "sent");
  const email = calls.find((x) => x.url.includes("resend"));
  const batch = JSON.parse(email.init.body);
  assert.equal(batch.length, 2);
  assert.deepEqual(batch[0].to, ["contact@sjdtradehouse.com"]);
  assert.deepEqual(batch[1].to, ["test@example.com"]);
  for (const mail of batch) assert.ok(mail.subject.includes(result.reference));
  assert.equal(email.init.headers["Idempotency-Key"], "sjd/" + key);
});
test("email failure returns stored reference and pending state, never claims delivery", async () => {
  const { handler } = harness({ emailFailure: true });
  const res = await handler(request());
  assert.equal(res.status, 202);
  assert.deepEqual(await res.json(), {
    ok: true,
    reference: "SJD-RFQ-2026-0001",
    emailStatus: "pending",
  });
});
test("storage failure never produces a success or sends email", async () => {
  const { handler, calls } = harness({ databaseFailure: true });
  assert.equal((await handler(request())).status, 502);
  assert.equal(
    calls.some((c) => c.url.includes("resend")),
    false,
  );
});
test("rejects foreign origin and mismatched Turnstile hostname", async () => {
  const { handler, calls } = harness();
  assert.equal(
    (await handler(request(payload(), "https://evil.example"))).status,
    403,
  );
  assert.equal(calls.length, 0);
  assert.equal(
    (await harness({ host: "evil.example" }).handler(request())).status,
    400,
  );
});
test("already-sent retry reuses the reference without sending email again", async () => {
  const { handler, calls } = harness({ alreadySent: true });
  assert.equal((await handler(request())).status, 200);
  assert.equal(
    calls.some((c) => c.url.includes("resend")),
    false,
  );
});
test("missing configuration fails closed", async () => {
  const h = makeHandler({
    env: (k) => (k === "ALLOWED_ORIGINS" ? settings[k] : undefined),
    fetch: () => {
      throw Error("Should not fetch");
    },
  });
  assert.equal((await h(request())).status, 503);
});
test("email HTML escapes user-controlled markup", () => {
  const batch = emailBatch(
    "rfq",
    { ...data, notes: "<script>alert(1)</script>" },
    "SJD-RFQ-2026-0001",
    "desk@example.com",
    "contact@sjdtradehouse.com",
    "two working days",
  );
  assert.ok(batch[0].html.includes("&lt;script&gt;"));
  assert.equal(batch[0].html.includes("<script>"), false);
});
test("supplier and contact submissions have independent schemas", () => {
  assert.equal(
    validateSubmission(
      payload({
        kind: "supplier",
        data: {
          company: "Packer",
          country: "Egypt",
          website: "",
          name: "Test",
          email: "supplier@example.com",
          phone: "+201000000000",
          packingAddress: "Test address",
          products: "Medjool Large",
          annualVolume: "10",
          markets: "India",
          indiaExperience: "Yes",
          certifications: "None",
          acceptsLC: "Yes",
          acceptsInspection: "Yes",
          samples: "Available",
          notes: "",
        },
      }),
    ).kind,
    "supplier",
  );
  assert.equal(
    validateSubmission(
      payload({
        kind: "contact",
        data: {
          name: "Test",
          company: "",
          email: "test@example.com",
          phone: "",
          topic: "General enquiry",
          message: "Test enquiry",
        },
      }),
    ).kind,
    "contact",
  );
});
test("PostgreSQL migration assigns unique references, prevents duplicate retries and protects records", async () => {
  const db = new PGlite();
  await db.exec(
    "CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role;",
  );
  let legacy = await readFile(
    new URL(
      "../supabase/migrations/20260728082304_create_avantspecs_tables.sql",
      import.meta.url,
    ),
    "utf8",
  );
  await db.exec(legacy);
  await db.exec(
    await readFile(
      new URL(
        "../supabase/migrations/20261129090000_secure_sourcing_enquiries.sql",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  const reserve = async (
    k = key,
    hash = "hash",
    email = "buyer",
    type = "rfq",
  ) =>
    (
      await db.query(
        "SELECT reserve_sjd_enquiry($1,$2,$3,$4,$5,$6,$7) AS result",
        [
          type,
          k,
          JSON.stringify(data),
          hash,
          "ip",
          email,
          "https://sjdtradehouse.com",
        ],
      )
    ).rows[0].result;
  const first = await reserve();
  const retry = await reserve();
  assert.equal(first.reference, retry.reference);
  assert.match(first.reference, /^SJD-RFQ-\d{4}-0001$/);
  await assert.rejects(() => reserve(key, "changed"), /key_conflict/);
  const second = await reserve("12345678-1234-4234-8234-123456789013");
  assert.match(second.reference, /-0002$/);
  const supplier = await reserve(
    "12345678-1234-4234-8234-123456789014",
    "hash",
    "supplier",
    "supplier",
  );
  assert.match(supplier.reference, /^SJD-SUP-\d{4}-0001$/);
  for (let i = 15; i <= 21; i++)
    await reserve(`12345678-1234-4234-8234-1234567890${i}`);
  await assert.rejects(
    () => reserve("12345678-1234-4234-8234-123456789022"),
    /rate_limit/,
  );
  await db.exec("SET ROLE anon");
  await assert.rejects(
    () => db.query("SELECT * FROM public.sjd_enquiries"),
    /permission denied/,
  );
  await assert.rejects(
    () =>
      db.query("SELECT public.reserve_sjd_enquiry($1,$2,$3,$4,$5,$6,$7)", [
        "rfq",
        key,
        "{}",
        "x",
        "x",
        "x",
        "x",
      ]),
    /permission denied/,
  );
  await db.close();
});
