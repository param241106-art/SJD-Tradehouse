import { validateSubmission, type Kind } from "./schema.ts";
type RecordRow = {
  reference: string;
  email_status: string;
  created_at: string;
  mail_payload: unknown[];
};
export type Dependencies = {
  env: (name: string) => string | undefined;
  fetch: typeof fetch;
  now?: () => Date;
  log?: (message: string) => void;
};
const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
export function emailBatch(
  kind: Kind,
  data: Record<string, string>,
  reference: string,
  from: string,
  to: string,
  replyTime: string,
) {
  const title =
    kind === "rfq"
      ? "Quote request"
      : kind === "supplier"
        ? "Supplier application"
        : "Contact enquiry";
  const text = Object.entries(data)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
  const rows = Object.entries(data)
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><th style="text-align:left;padding:10px;border-bottom:1px solid #ddd">${esc(k)}</th><td style="padding:10px;border-bottom:1px solid #ddd;white-space:pre-wrap">${esc(v)}</td></tr>`,
    )
    .join("");
  const shell = (body: string) =>
    `<div style="max-width:620px;margin:auto;font:16px/1.6 Arial;color:#12291d"><div style="background:#12291d;color:#d8b66e;padding:24px;font-size:22px">SJD TRADEHOUSE</div><div style="padding:25px">${body}<p style="padding:16px;background:#edf0e8;font-weight:bold">${esc(reference)}</p><table style="border-collapse:collapse;width:100%;font-size:14px">${rows}</table><p>Rohtak, Haryana, India · ${esc(to)}</p></div></div>`;
  return [
    {
      from,
      to: [to],
      reply_to: data.email,
      subject: `${reference} — ${title}`,
      text: `${title}\nReference: ${reference}\n\n${text}`,
      html: shell(
        `<h1 style="font-size:22px">${title}</h1><p>A new enquiry has been saved. Reply to the sender to follow up.</p>`,
      ),
    },
    {
      from,
      to: [data.email],
      reply_to: to,
      subject: `Your SJD enquiry: ${reference}`,
      text: `Thank you. Your enquiry is saved. Reference: ${reference}\nWe will reply within ${replyTime}.\nThis is an enquiry acknowledgement, not an order confirmation.\n\n${text}`,
      html: shell(
        `<h1 style="font-size:22px">Thank you for your enquiry.</h1><p>We will reply within ${esc(replyTime)}. Please use your reference when you contact us.</p><p>This acknowledgement is not an order confirmation.</p>`,
      ),
    },
  ];
}
async function digest(value: string) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return [...new Uint8Array(bytes)]
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
}
export function makeHandler(deps: Dependencies) {
  return async (req: Request): Promise<Response> => {
    const origin = req.headers.get("origin") || "";
    const allowed = (deps.env("ALLOWED_ORIGINS") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      Vary: "Origin",
    };
    if (allowed.includes(origin)) {
      headers["Access-Control-Allow-Origin"] = origin;
      headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
      headers["Access-Control-Allow-Headers"] = "Content-Type";
    }
    const respond = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), { status, headers });
    if (!allowed.includes(origin))
      return respond({ error: "Origin not allowed." }, 403);
    if (req.method === "OPTIONS")
      return new Response(null, { status: 204, headers });
    if (req.method !== "POST")
      return respond({ error: "Method not allowed." }, 405);
    if (!req.headers.get("content-type")?.includes("application/json"))
      return respond({ error: "Send JSON." }, 415);
    const required = [
      "SUPABASE_URL",
      "SUPABASE_SERVICE_ROLE_KEY",
      "RESEND_API_KEY",
      "RESEND_FROM_EMAIL",
      "ENQUIRY_TO_EMAIL",
      "TURNSTILE_SECRET_KEY",
      "REPLY_TIME",
      "RATE_LIMIT_SALT",
    ];
    if (required.some((k) => !deps.env(k)))
      return respond(
        {
          error:
            "Online enquiries are temporarily unavailable. Please email contact@sjdtradehouse.com.",
        },
        503,
      );
    if (Number(req.headers.get("content-length") || 0) > 24000)
      return respond({ error: "Request too large." }, 413);
    let raw;
    try {
      const text = await req.text();
      if (text.length > 24000)
        return respond({ error: "Request too large." }, 413);
      raw = JSON.parse(text);
    } catch {
      return respond({ error: "Invalid request body." }, 400);
    }
    const parsed = validateSubmission(raw);
    if ("error" in parsed) return respond(parsed, 400);
    try {
      const check = await deps.fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            secret: deps.env("TURNSTILE_SECRET_KEY"),
            response: parsed.turnstileToken,
            idempotency_key: parsed.idempotencyKey,
          }),
          signal: AbortSignal.timeout(10000),
        },
      );
      if (!check.ok)
        return respond(
          { error: "Security verification is unavailable. Please retry." },
          502,
        );
      const verified = await check.json();
      if (
        !verified.success ||
        verified.action !== parsed.kind ||
        verified.hostname !== new URL(origin).hostname
      )
        return respond(
          { error: "Security check expired or failed. Please try again." },
          400,
        );
      const dbHeaders = {
        "Content-Type": "application/json",
        apikey: deps.env("SUPABASE_SERVICE_ROLE_KEY")!,
        Authorization: "Bearer " + deps.env("SUPABASE_SERVICE_ROLE_KEY")!,
      };
      const base = deps.env("SUPABASE_URL")! + "/rest/v1";
      const ip =
        req.headers.get("cf-connecting-ip") ||
        req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
        "unknown";
      const payloadHash = await digest(
        JSON.stringify({ kind: parsed.kind, data: parsed.data }),
      );
      const reserve = await deps.fetch(base + "/rpc/reserve_sjd_enquiry", {
        method: "POST",
        headers: dbHeaders,
        body: JSON.stringify({
          p_kind: parsed.kind,
          p_key: parsed.idempotencyKey,
          p_payload: parsed.data,
          p_hash: payloadHash,
          p_rate_key: await digest(deps.env("RATE_LIMIT_SALT")! + ip),
          p_email_key: await digest(parsed.data.email.toLowerCase()),
          p_origin: origin,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (!reserve.ok) {
        const failure = await reserve.json().catch(() => ({}));
        if (failure.message === "rate_limit")
          return respond(
            {
              error:
                "Too many enquiries. Please wait an hour or contact the desk.",
            },
            429,
          );
        if (failure.message === "key_conflict")
          return respond(
            {
              error:
                "This submission changed after sending. Please refresh and try again.",
            },
            409,
          );
        throw new Error("storage");
      }
      const record: RecordRow = await reserve.json();
      if (record.email_status === "sent")
        return respond({
          ok: true,
          reference: record.reference,
          emailStatus: "sent",
        });
      // A durable saved record is the success boundary. Email acceptance is reported separately.
      // Avoid an uncertain resend after the provider’s 24-hour idempotency window.
      if (
        (deps.now?.() || new Date()).getTime() -
          new Date(record.created_at).getTime() >
        23 * 3600000
      )
        return respond(
          { ok: true, reference: record.reference, emailStatus: "pending" },
          202,
        );
      const batch = record.mail_payload?.length
        ? record.mail_payload
        : emailBatch(
            parsed.kind,
            parsed.data,
            record.reference,
            deps.env("RESEND_FROM_EMAIL")!,
            deps.env("ENQUIRY_TO_EMAIL")!,
            deps.env("REPLY_TIME")!,
          );
      if (!record.mail_payload?.length) {
        const saved = await deps.fetch(
          base + "/sjd_enquiries?idempotency_key=eq." + parsed.idempotencyKey,
          {
            method: "PATCH",
            headers: dbHeaders,
            body: JSON.stringify({ mail_payload: batch }),
            signal: AbortSignal.timeout(10000),
          },
        );
        if (!saved.ok)
          return respond(
            { ok: true, reference: record.reference, emailStatus: "pending" },
            202,
          );
      }
      let sent = false;
      try {
        const mail = await deps.fetch("https://api.resend.com/emails/batch", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + deps.env("RESEND_API_KEY"),
            "Idempotency-Key": "sjd/" + parsed.idempotencyKey,
          },
          body: JSON.stringify(batch),
          signal: AbortSignal.timeout(10000),
        });
        const receipt = await mail.json().catch(() => ({}));
        sent =
          mail.ok && Array.isArray(receipt.data) && receipt.data.length === 2;
      } catch {
        deps.log?.(
          "Email provider request failed; saved enquiry requires follow-up.",
        );
      }
      try {
        await deps.fetch(
          base + "/sjd_enquiries?idempotency_key=eq." + parsed.idempotencyKey,
          {
            method: "PATCH",
            headers: dbHeaders,
            body: JSON.stringify({
              email_status: sent ? "sent" : "pending",
              mail_attempted_at: (deps.now?.() || new Date()).toISOString(),
            }),
            signal: AbortSignal.timeout(10000),
          },
        );
      } catch {
        deps.log?.(
          "Email status update failed; retry uses the same provider idempotency key.",
        );
      }
      return respond(
        {
          ok: true,
          reference: record.reference,
          emailStatus: sent ? "sent" : "pending",
        },
        sent ? 200 : 202,
      );
    } catch {
      deps.log?.("Enquiry processing failed. No payload or secret logged.");
      return respond(
        {
          error:
            "We could not confirm the submission. Please retry with the same details.",
        },
        502,
      );
    }
  };
}
