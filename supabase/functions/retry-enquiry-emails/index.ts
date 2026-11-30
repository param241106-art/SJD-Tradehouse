// Schedule every five minutes using a server-side authenticated call.
// The provider key makes retries safe within its 24-hour idempotency window.
import { emailBatch } from "../_shared/handler.ts";
Deno.serve(async (req: Request) => {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const retryToken = Deno.env.get("RETRY_AUTH_TOKEN");
  if (!key || !retryToken || req.headers.get("authorization") !== "Bearer " + retryToken)
    return new Response("Unauthorised", { status: 401 });
  if (req.method !== "POST")
    return new Response("Method not allowed", { status: 405 });
  const url = Deno.env.get("SUPABASE_URL");
  const resend = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("RESEND_FROM_EMAIL");
  const to = Deno.env.get("ENQUIRY_TO_EMAIL");
  const replyTime = Deno.env.get("REPLY_TIME");
  if (!url || !resend || !from || !to || !replyTime)
    return new Response("Not configured", { status: 503 });
  const headers = {
    apikey: key,
    Authorization: "Bearer " + key,
    "Content-Type": "application/json",
  };
  try {
    const since = new Date(Date.now() - 23 * 3600000).toISOString();
    const response = await fetch(
      url +
        "/rest/v1/sjd_enquiries?email_status=eq.pending&created_at=gte." +
        encodeURIComponent(since) +
        "&order=created_at.asc&limit=25",
      { headers, signal: AbortSignal.timeout(10000) },
    );
    if (!response.ok) throw new Error("Read failed");
    const rows = await response.json();
    let accepted = 0;
    for (const row of rows) {
      if (!Array.isArray(row.mail_payload) || row.mail_payload.length !== 2) {
        row.mail_payload = emailBatch(
          row.kind,
          row.payload,
          row.reference,
          from,
          to,
          replyTime,
        );
        const prepared = await fetch(
          url + "/rest/v1/sjd_enquiries?id=eq." + row.id,
          {
            method: "PATCH",
            headers,
            body: JSON.stringify({ mail_payload: row.mail_payload }),
            signal: AbortSignal.timeout(10000),
          },
        );
        if (!prepared.ok) continue;
      }
      const mail = await fetch("https://api.resend.com/emails/batch", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + resend,
          "Content-Type": "application/json",
          "Idempotency-Key": "sjd/" + row.idempotency_key,
        },
        body: JSON.stringify(row.mail_payload),
        signal: AbortSignal.timeout(10000),
      });
      const receipt = await mail.json().catch(() => ({}));
      const sent =
        mail.ok && Array.isArray(receipt.data) && receipt.data.length === 2;
      const saved = await fetch(
        url + "/rest/v1/sjd_enquiries?id=eq." + row.id,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({
            email_status: sent ? "sent" : "pending",
            mail_attempted_at: new Date().toISOString(),
          }),
          signal: AbortSignal.timeout(10000),
        },
      );
      if (sent && saved.ok) accepted++;
      // Respect the email provider's default request rate.
      await new Promise((r) => setTimeout(r, 600));
    }
    return Response.json({ examined: rows.length, accepted });
  } catch {
    return Response.json(
      { error: "Retry incomplete; pending rows retained." },
      { status: 502 },
    );
  }
});
