import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, LockKeyhole, Loader2 } from "lucide-react";
import { company } from "@/data/content";
import { href, track } from "@/lib/site";

type Kind = "rfq" | "supplier" | "contact";
type Field = {
  name: string;
  label: string;
  type?: string;
  options?: string[];
  optional?: boolean;
  hint?: string;
  wide?: boolean;
  min?: number;
  autoComplete?: string;
};
type Step = { title: string; fields: Field[] };
export const formSteps: Record<Kind, Step[]> = {
  rfq: [
    {
      title: "Your requirement",
      fields: [
        {
          name: "product",
          label: "Product",
          options: ["Egyptian Medjool dates", "Other food requirement"],
          wide: true,
        },
        {
          name: "grade",
          label: "Grade / size",
          hint: "For example, your required count per kg.",
        },
        {
          name: "quantity",
          label: "Quantity (MT)",
          type: "number",
          min: 0.001,
          hint: "Metric tonnes. Medjool minimum: 20 MT.",
        },
        {
          name: "frequency",
          label: "Order frequency",
          options: ["One-off", "Monthly"],
        },
        {
          name: "port",
          label: "Destination port",
          hint: "For example, Nhava Sheva or Mundra.",
        },
        { name: "arrivalMonth", label: "Target arrival month", type: "month" },
        { name: "packing", label: "Packing preference" },
        {
          name: "clearance",
          label: "Help coordinating clearance?",
          options: ["Yes", "No"],
        },
        {
          name: "currentPrice",
          label: "Current price paid (₹/kg)",
          type: "number",
          min: 0,
          optional: true,
          hint: "Optional — helps us show your saving.",
        },
      ],
    },
    {
      title: "Your business",
      fields: [
        { name: "name", label: "Your name", autoComplete: "name" },
        { name: "company", label: "Company", autoComplete: "organization" },
        { name: "city", label: "City", autoComplete: "address-level2" },
        {
          name: "phone",
          label: "Phone / WhatsApp",
          type: "tel",
          autoComplete: "tel",
        },
        {
          name: "email",
          label: "Work email",
          type: "email",
          autoComplete: "email",
        },
        {
          name: "gstin",
          label: "GSTIN",
          hint: "Goods and Services Tax Identification Number (15 characters).",
        },
        {
          name: "iec",
          label: "Importer Exporter Code (IEC)",
          options: ["Have", "Applying", "No"],
        },
        {
          name: "fssai",
          label: "FSSAI import licence",
          options: ["Have", "No"],
          hint: "Food Safety and Standards Authority of India.",
        },
      ],
    },
    {
      title: "Review & send",
      fields: [
        {
          name: "notes",
          label: "Anything else we should know?",
          type: "textarea",
          optional: true,
          wide: true,
        },
      ],
    },
  ],
  supplier: [
    {
      title: "Your business",
      fields: [
        { name: "company", label: "Company", autoComplete: "organization" },
        { name: "country", label: "Country", autoComplete: "country-name" },
        {
          name: "website",
          label: "Website",
          type: "url",
          optional: true,
          hint: "Use https://; leave blank if you do not have one.",
        },
        { name: "name", label: "Contact name", autoComplete: "name" },
        {
          name: "email",
          label: "Contact email",
          type: "email",
          autoComplete: "email",
        },
        {
          name: "phone",
          label: "Phone / WhatsApp",
          type: "tel",
          autoComplete: "tel",
        },
        {
          name: "packingAddress",
          label: "Packing-house address",
          type: "textarea",
          wide: true,
        },
      ],
    },
    {
      title: "Products & exports",
      fields: [
        {
          name: "products",
          label: "Products and grades",
          type: "textarea",
          wide: true,
        },
        {
          name: "annualVolume",
          label: "Annual export volume (MT)",
          hint: "Metric tonnes exported per year.",
          type: "number",
          min: 0,
        },
        { name: "markets", label: "Export markets" },
        {
          name: "indiaExperience",
          label: "Export experience with India?",
          options: ["Yes", "No"],
        },
        {
          name: "certifications",
          label: "Certifications",
          hint: "List scheme, issuer and validity; write “None” if applicable.",
        },
        {
          name: "acceptsLC",
          label: "Accepts letter of credit (LC)?",
          options: ["Yes", "No"],
        },
        {
          name: "acceptsInspection",
          label: "Accepts independent pre-shipment inspection?",
          options: ["Yes", "No"],
        },
        {
          name: "samples",
          label: "Sample availability",
          options: ["Available", "Available on request", "Not available"],
        },
      ],
    },
    {
      title: "Review & send",
      fields: [
        {
          name: "notes",
          label: "Additional information",
          type: "textarea",
          optional: true,
          wide: true,
        },
      ],
    },
  ],
  contact: [
    {
      title: "Your message",
      fields: [
        { name: "name", label: "Your name", autoComplete: "name" },
        {
          name: "company",
          label: "Company",
          autoComplete: "organization",
          optional: true,
        },
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        {
          name: "phone",
          label: "Phone / WhatsApp",
          type: "tel",
          autoComplete: "tel",
          optional: true,
        },
        {
          name: "topic",
          label: "Enquiry topic",
          options: [
            "General enquiry",
            "Future importer-of-record service",
            "Future product category",
            "Privacy request",
          ],
        },
        {
          name: "message",
          label: "Your message",
          type: "textarea",
          wide: true,
        },
      ],
    },
  ],
};

export function validateField(
  field: Field,
  value: string,
  data: Record<string, string>,
) {
  if (!value.trim()) return field.optional ? "" : "Please complete this field.";
  if (value.length > (field.type === "textarea" ? 4000 : 250))
    return "Please shorten this entry.";
  if (field.options && !field.options.includes(value))
    return "Please choose an option from the list.";
  if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
    return "Enter a valid email address.";
  if (field.type === "tel" && !/^\+?[\d\s().-]{7,25}$/.test(value))
    return "Enter a phone number with country code.";
  if (field.type === "url" && !/^https?:\/\/[^\s.]+\.[^\s]+$/.test(value))
    return "Enter a full website address starting with https://.";
  if (
    field.name === "gstin" &&
    !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(value.toUpperCase())
  )
    return "Enter a GSTIN in the 15-character format.";
  if (
    field.type === "number" &&
    (!Number.isFinite(Number(value)) || Number(value) < (field.min || 0))
  )
    return `Enter a number of at least ${field.min || 0}.`;
  if (
    field.name === "quantity" &&
    data.product === "Egyptian Medjool dates" &&
    Number(value) < 20
  )
    return "Egyptian Medjool starts at one 20 MT container.";
  if (field.type === "month" && !/^\d{4}-(0[1-9]|1[0-2])$/.test(value))
    return "Choose an arrival month.";
  return "";
}

let turnstileLoad: Promise<void> | undefined;
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve();
  if (!turnstileLoad)
    turnstileLoad = new Promise<void>((resolve, reject) => {
      const s = document.createElement("script");
      s.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        turnstileLoad = undefined;
        reject(new Error("Spam check could not load."));
      };
      document.head.appendChild(s);
    });
  return turnstileLoad;
}

export function EnquiryForm({
  kind,
  product,
}: {
  kind: Kind;
  product?: string;
}) {
  const steps = formSteps[kind];
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Record<string, string>>(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      product:
        product ||
        (["Egyptian Medjool dates", "Other food requirement"].includes(
          params.get("product") || "",
        )
          ? params.get("product")!
          : "Egyptian Medjool dates"),
      arrivalMonth: params.get("arrivalMonth") || "",
      topic:
        params.get("topic") === "Future importer-of-record service"
          ? "Future importer-of-record service"
          : "General enquiry",
    };
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [consent, setConsent] = useState(false);
  const [token, setToken] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const challenge = useRef<HTMLDivElement>(null);
  const widget = useRef<string>();
  const requestId = useRef<string>();
  const lastAttempt = useRef<string>();
  const finalStep = step === steps.length - 1;
  const sitekey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  const endpoint =
    import.meta.env.VITE_FORM_ENDPOINT ||
    (import.meta.env.VITE_SUPABASE_URL
      ? import.meta.env.VITE_SUPABASE_URL + "/functions/v1/submit-enquiry"
      : "");
  const ready = !!endpoint && !!sitekey;
  useEffect(() => {
    if (!finalStep || !sitekey || !challenge.current) return;
    let active = true;
    loadTurnstile()
      .then(() => {
        if (active && challenge.current)
          widget.current = window.turnstile!.render(challenge.current, {
            sitekey,
            action: kind,
            theme: "light",
            size: "flexible",
            callback: (t: string) => setToken(t),
            "expired-callback": () => setToken(""),
            "error-callback": () => {
              setToken("");
              setStatus(
                "The security check could not complete. Please try again.",
              );
            },
          });
      })
      .catch(() =>
        setStatus(
          "The security check could not load. Please refresh or contact us by email.",
        ),
      );
    return () => {
      active = false;
      if (widget.current) {
        window.turnstile?.remove(widget.current);
        widget.current = undefined;
      }
    };
  }, [finalStep, kind, sitekey]);
  function validate(fields: Field[]) {
    const next: Record<string, string> = {};
    for (const field of fields) {
      const error = validateField(field, data[field.name] || "", data);
      if (error) next[field.name] = error;
    }
    setErrors(next);
    if (Object.keys(next).length) {
      setTimeout(
        () =>
          form.current
            ?.querySelector<HTMLElement>('[aria-invalid="true"]')
            ?.focus(),
        0,
      );
      return false;
    }
    return true;
  }
  function changeStep(next: number) {
    setStep(next);
    setStatus("");
    setErrors({});
    setTimeout(() => {
      form.current?.querySelector<HTMLElement>(".form-step-title")?.focus();
      form.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    setStatus("");
    if (!validate(steps[step].fields)) return;
    if (!finalStep) {
      changeStep(step + 1);
      return;
    }
    if (!consent) {
      setErrors({ consent: "Please confirm consent to send your enquiry." });
      return;
    }
    if (!ready) {
      setStatus(
        "Online submission is not connected yet. Your enquiry has not been sent. Please email " +
          company.email +
          " or use WhatsApp.",
      );
      return;
    }
    if (!token) {
      setStatus("Please complete the security check before sending.");
      return;
    }
    const fields = steps.flatMap((s) => s.fields);
    if (!validate(fields)) {
      const first = fields.find((f) =>
        validateField(f, data[f.name] || "", data),
      );
      setStep(
        steps.findIndex((s) => s.fields.some((f) => f.name === first?.name)),
      );
      return;
    }
    const payload = Object.fromEntries(
      fields.map((f) => [f.name, (data[f.name] || "").trim()]),
    );
    if (payload.gstin) payload.gstin = payload.gstin.toUpperCase();
    const serialized = JSON.stringify(payload);
    if (serialized !== lastAttempt.current) {
      requestId.current = crypto.randomUUID();
      lastAttempt.current = serialized;
    }
    setBusy(true);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          data: payload,
          consent: true,
          website:
            form.current?.querySelector<HTMLInputElement>(
              '[name="company_website_check"]',
            )?.value || "",
          turnstileToken: token,
          idempotencyKey: requestId.current,
        }),
        signal: AbortSignal.timeout(25000),
      });
      const result = await response.json();
      if (
        !response.ok ||
        !result.ok ||
        !/^SJD-(RFQ|SUP|CON)-\d{4}-\d{4,}$/.test(result.reference || "")
      )
        throw new Error(
          result.error ||
            "We could not confirm your submission. Please try again.",
        );
      sessionStorage.setItem(
        "sjd-receipt",
        JSON.stringify({
          reference: result.reference,
          emailStatus: result.emailStatus,
          kind,
        }),
      );
      track(
        kind === "rfq"
          ? "RFQ Submission"
          : kind === "supplier"
            ? "Supplier Submission"
            : "Contact Submission",
      );
      window.location.assign(href("/thank-you/"));
    } catch (err) {
      setStatus(
        err instanceof Error && err.name !== "TimeoutError"
          ? err.message
          : "We could not confirm the result. Retry with the same details; duplicate submissions are prevented.",
      );
      setToken("");
      if (widget.current) window.turnstile?.reset(widget.current);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      method="post"
      className="enquiry-form"
      ref={form}
      noValidate
      onSubmit={submit}
      aria-label={
        kind === "rfq"
          ? "Request a quote"
          : kind === "supplier"
            ? "Supplier application"
            : "Contact form"
      }
    >
      {steps.length > 1 && (
        <ol className="form-progress" aria-label="Form progress">
          {steps.map((s, i) => (
            <li
              className={i === step ? "current" : i < step ? "complete" : ""}
              key={s.title}
              aria-current={i === step ? "step" : undefined}
            >
              <span>{i < step ? <Check size={14} /> : i + 1}</span>
              <strong>{s.title}</strong>
            </li>
          ))}
        </ol>
      )}
      <h3 className="form-step-title" tabIndex={-1}>
        {steps[step].title}
      </h3>
      <p className="small-note">Fields are required unless marked optional.</p>
      <div className="form-fields">
        {steps[step].fields.map((field) => {
          const id = `${kind}-${field.name}`;
          const described =
            [
              field.hint ? id + "-hint" : "",
              errors[field.name] ? id + "-error" : "",
            ]
              .filter(Boolean)
              .join(" ") || undefined;
          const props = {
            id,
            name: field.name,
            value: data[field.name] || "",
            required: !field.optional,
            "aria-invalid": !!errors[field.name],
            "aria-describedby": described,
            onChange: (
              e: React.ChangeEvent<
                HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
              >,
            ) => {
              setData({ ...data, [field.name]: e.target.value });
              if (errors[field.name])
                setErrors({ ...errors, [field.name]: "" });
            },
            onBlur: () =>
              setErrors((old) => ({
                ...old,
                [field.name]: validateField(
                  field,
                  data[field.name] || "",
                  data,
                ),
              })),
          };
          return (
            <div
              className={"field " + (field.wide ? "wide" : "")}
              key={field.name}
            >
              <label htmlFor={id}>
                {field.label}
                {field.optional && (
                  <span className="optional"> (optional)</span>
                )}
              </label>
              {field.options ? (
                <select {...props}>
                  <option value="">Select an option</option>
                  {field.options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : field.type === "textarea" ? (
                <textarea {...props} rows={4} maxLength={4000} />
              ) : (
                <input
                  {...props}
                  type={field.type || "text"}
                  min={field.min}
                  step={field.type === "number" ? "any" : undefined}
                  maxLength={250}
                  autoComplete={field.autoComplete}
                />
              )}{" "}
              {field.hint && (
                <p className="field-hint" id={id + "-hint"}>
                  {field.hint}
                </p>
              )}
              {errors[field.name] && (
                <p className="field-error" id={id + "-error"}>
                  {errors[field.name]}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <div className="honey" aria-hidden="true">
        <label htmlFor={kind + "-check"}>Leave this field empty</label>
        <input
          id={kind + "-check"}
          name="company_website_check"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      {finalStep && (
        <>
          {steps.length > 1 && (
            <details className="review-details" open>
              <summary>Review your details</summary>
              <dl>
                {steps
                  .slice(0, -1)
                  .flatMap((s) => s.fields)
                  .map((f) => (
                    <div key={f.name}>
                      <dt>{f.label}</dt>
                      <dd>{data[f.name] || "Not provided"}</dd>
                    </div>
                  ))}
              </dl>
              <p>Use “Back” to change your details.</p>
            </details>
          )}
          <div className="consent">
            <input
              id={kind + "-consent"}
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                setErrors({ ...errors, consent: "" });
              }}
              aria-invalid={!!errors.consent}
              aria-describedby={
                errors.consent ? kind + "-consent-error" : undefined
              }
            />
            <label htmlFor={kind + "-consent"}>
              I agree to SJD processing my information to respond to this
              enquiry, as described in the{" "}
              <a href={href("/privacy/")} target="_blank" rel="noreferrer">
                Privacy policy
              </a>
              .
            </label>
          </div>
          {errors.consent && (
            <p className="field-error" id={kind + "-consent-error"}>
              {errors.consent}
            </p>
          )}
          <div ref={challenge} className="turnstile-container" />
          {!ready && (
            <div className="form-service-note">
              <strong>Online submission is awaiting activation.</strong>
              <p>
                You can prepare your details here. To send them now, email{" "}
                <a href={"mailto:" + company.email}>{company.email}</a> or{" "}
                <a
                  href={company.whatsapp}
                  onClick={() => track("WhatsApp Click")}
                >
                  contact us on WhatsApp
                </a>
                .
              </p>
            </div>
          )}
        </>
      )}
      {status && (
        <div className="form-status" role="alert">
          {status}
        </div>
      )}
      <div className="form-actions">
        {step > 0 && (
          <button
            className="button secondary"
            type="button"
            onClick={() => changeStep(step - 1)}
            disabled={busy}
          >
            Back
          </button>
        )}
        <button className="button" type="submit" disabled={busy}>
          {busy ? (
            <>
              <Loader2 className="spinner" size={18} />
              Sending…
            </>
          ) : finalStep ? (
            kind === "rfq" ? (
              "Send quote request"
            ) : kind === "supplier" ? (
              "Send application"
            ) : (
              "Send message"
            )
          ) : (
            "Continue"
          )}
        </button>
      </div>
      <p className="privacy-note">
        <LockKeyhole size={14} />
        Your details are used for this enquiry. No newsletter signup.
      </p>
    </form>
  );
}
