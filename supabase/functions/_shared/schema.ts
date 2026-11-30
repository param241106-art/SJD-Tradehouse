export type Kind = "rfq" | "supplier" | "contact";
const fieldSets: Record<Kind, string[]> = {
  rfq: [
    "product",
    "grade",
    "quantity",
    "frequency",
    "port",
    "arrivalMonth",
    "packing",
    "clearance",
    "currentPrice",
    "name",
    "company",
    "city",
    "phone",
    "email",
    "gstin",
    "iec",
    "fssai",
    "notes",
  ],
  supplier: [
    "company",
    "country",
    "website",
    "name",
    "email",
    "phone",
    "packingAddress",
    "products",
    "annualVolume",
    "markets",
    "indiaExperience",
    "certifications",
    "acceptsLC",
    "acceptsInspection",
    "samples",
    "notes",
  ],
  contact: ["name", "company", "email", "phone", "topic", "message"],
};
const optional: Record<Kind, string[]> = {
  rfq: ["currentPrice", "notes"],
  supplier: ["website", "notes"],
  contact: ["company", "phone"],
};
const choices: Record<string, string[]> = {
  product: ["Egyptian Medjool dates", "Other food requirement"],
  frequency: ["One-off", "Monthly"],
  clearance: ["Yes", "No"],
  iec: ["Have", "Applying", "No"],
  fssai: ["Have", "No"],
  indiaExperience: ["Yes", "No"],
  acceptsLC: ["Yes", "No"],
  acceptsInspection: ["Yes", "No"],
  samples: ["Available", "Available on request", "Not available"],
  topic: [
    "General enquiry",
    "Future importer-of-record service",
    "Future product category",
    "Privacy request",
  ],
};
export function validateSubmission(
  raw: unknown,
):
  | {
      kind: Kind;
      data: Record<string, string>;
      idempotencyKey: string;
      turnstileToken: string;
    }
  | { error: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw))
    return { error: "Invalid request." };
  const p = raw as Record<string, unknown>;
  if (!["rfq", "supplier", "contact"].includes(String(p.kind)))
    return { error: "Invalid enquiry type." };
  if (p.consent !== true) return { error: "Consent is required." };
  if (p.website) return { error: "Submission rejected." };
  if (
    typeof p.idempotencyKey !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      p.idempotencyKey,
    )
  )
    return { error: "Invalid submission key." };
  if (
    typeof p.turnstileToken !== "string" ||
    !p.turnstileToken ||
    p.turnstileToken.length > 2048
  )
    return { error: "Complete the security check." };
  if (!p.data || typeof p.data !== "object" || Array.isArray(p.data))
    return { error: "Invalid form fields." };
  const kind = p.kind as Kind;
  const incoming = p.data as Record<string, unknown>;
  const data: Record<string, string> = {};
  for (const field of fieldSets[kind]) {
    const rawValue = incoming[field] ?? "";
    if (typeof rawValue !== "string")
      return { error: "Invalid field: " + field };
    let value = rawValue.trim();
    if (field === "gstin") value = value.toUpperCase();
    if (!optional[kind].includes(field) && !value)
      return { error: "Please complete " + field + "." };
    if (
      value.length >
      (["message", "notes", "products", "packingAddress"].includes(field)
        ? 4000
        : 250)
    )
      return { error: "Entry too long: " + field };
    if (choices[field] && value && !choices[field].includes(value))
      return { error: "Invalid option: " + field };
    data[field] = value;
  }
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
    /[\r\n]/.test(data.email)
  )
    return { error: "Enter a valid email address." };
  if (data.phone && !/^\+?[\d\s().-]{7,25}$/.test(data.phone))
    return { error: "Enter a valid phone number." };
  if (data.website && !/^https?:\/\/[^\s.]+\.[^\s]+$/.test(data.website))
    return { error: "Enter a full website URL." };
  if (kind === "rfq") {
    if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(data.gstin))
      return { error: "Enter a valid GSTIN format." };
    const q = Number(data.quantity);
    if (
      !Number.isFinite(q) ||
      q <= 0 ||
      (data.product === "Egyptian Medjool dates" && q < 20)
    )
      return { error: "Check the quantity. Medjool minimum is 20 MT." };
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(data.arrivalMonth))
      return { error: "Choose an arrival month." };
    if (
      data.currentPrice &&
      (!Number.isFinite(Number(data.currentPrice)) ||
        Number(data.currentPrice) < 0)
    )
      return { error: "Enter a valid current price." };
  }
  if (
    kind === "supplier" &&
    (!Number.isFinite(Number(data.annualVolume)) ||
      Number(data.annualVolume) < 0)
  )
    return { error: "Enter a valid export volume." };
  return {
    kind,
    data,
    idempotencyKey: p.idempotencyKey,
    turnstileToken: p.turnstileToken,
  };
}
