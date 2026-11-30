export const company = {
  name: "SJD TRADEHOUSE",
  email: "contact@sjdtradehouse.com",
  phone: "+919996064220",
  phoneDisplay: "+91 99960 64220",
  whatsapp:
    "https://wa.me/971585927251?text=" +
    encodeURIComponent("Hi SJD, I'd like a quote for ___"),
  whatsappDisplay: "+971 58 592 7251",
  location: "Rohtak, Haryana, India",
  tagline: "Sourced at origin. Checked before it ships.",
  responseTime: "[[reply time in working days]]",
};

// Switch off the seasonal banner here. Proof remains hidden until genuine files exist.
export const campaign = {
  enabled: true,
  deadline: "[[last order date]]",
  expires: "2027-02-08",
};
export const proof = { inspectionReport: "", chaChecklist: "" };

// Historical photograph used as atmosphere. It is a public-domain print of
// date palms in Egypt, not a picture of any SJD supplier.
export const heritage = {
  print: "images/Karnak_Date_Palms.webp",
  backdrop: "images/Karnak_Date_Palms_bg.webp",
  alt: "Nineteenth-century photograph of a grove of date palms at Karnak, Egypt",
  caption: "Date palms at Karnak, Egypt.",
  credit: "Félix Teynard, Karnak, 1851–52 · Public domain",
};
export const navigation = [
  ["For buyers", "/for-buyers/"],
  ["For suppliers", "/for-suppliers/"],
  ["How it works", "/how-it-works/"],
  ["Products", "/products/"],
  ["About", "/about/"],
  ["Contact", "/contact/"],
];

export const pages: Record<
  string,
  { title: string; description: string; label: string; image: string }
> = {
  "/": {
    title: "Medjool Dates Sourcing for India | SJD Tradehouse",
    description:
      "Source Egyptian Medjool dates from audited packers. Independent inspection, LC payment and one contact from enquiry to clearance.",
    label: "Home",
    image: "home",
  },
  "/for-buyers/": {
    title: "For Indian Food Import Buyers | SJD Tradehouse",
    description:
      "Buy Medjool dates in bulk for India. Compare CIF and landed cost with direct supplier contracts, inspection and coordinated clearance.",
    label: "For buyers",
    image: "buyers",
  },
  "/for-suppliers/": {
    title: "Supply Food to Indian Buyers | SJD Tradehouse",
    description:
      "Connect with verified Indian buyers. SJD coordinates compliance, independent inspection and LC payment with disclosed service fees.",
    label: "For suppliers",
    image: "suppliers",
  },
  "/how-it-works/": {
    title: "How Food Sourcing Works | SJD Tradehouse",
    description:
      "See each step from RFQ to customs clearance, who does what, how inspection fits the LC and when SJD service fees are due.",
    label: "How it works",
    image: "process",
  },
  "/products/": {
    title: "Bulk Medjool Dates from Egypt | SJD Tradehouse",
    description:
      "Explore Egyptian Medjool dates for Indian B2B buyers, by the 20 MT container. Ask about grade, packing and a CIF quote.",
    label: "Products",
    image: "products",
  },
  "/products/egyptian-medjool-dates/": {
    title: "Egyptian Medjool Dates for India | SJD Tradehouse",
    description:
      "Source Egyptian Medjool dates by the 20 MT container. View specifications, inspection requirements and documents. Request today’s CIF quote.",
    label: "Egyptian Medjool dates",
    image: "medjool",
  },
  "/about/": {
    title: "About Our Rohtak Sourcing Desk | SJD Tradehouse",
    description:
      "SJD Tradehouse is a sourcing and procurement desk in Rohtak, connecting Indian food buyers with audited origin suppliers.",
    label: "About",
    image: "about",
  },
  "/rfq/": {
    title: "Request a Bulk Dates Quote | SJD Tradehouse",
    description:
      "Send your product, grade, volume, destination port and arrival month. Request a CIF quote and help coordinating your import.",
    label: "Request a quote",
    image: "rfq",
  },
  "/suppliers/apply/": {
    title: "Become an Origin Supplier | SJD Tradehouse",
    description:
      "Apply to supply Indian food buyers. Share your products, export experience, certifications and acceptance of LC and independent inspection.",
    label: "Become a supplier",
    image: "apply",
  },
  "/contact/": {
    title: "Contact the Rohtak Trade Desk | SJD Tradehouse",
    description:
      "Contact SJD Tradehouse in Rohtak, Haryana for food sourcing, supplier enquiries and import coordination.",
    label: "Contact",
    image: "contact",
  },
  "/faq/": {
    title: "Dates Import & Sourcing FAQ | SJD Tradehouse",
    description:
      "Answers about the importer of record, LC payment, inspection, service fees, minimum orders, ports and clearance coordination.",
    label: "FAQ",
    image: "faq",
  },
  "/privacy/": {
    title: "Privacy Policy | SJD Tradehouse",
    description:
      "How SJD handles enquiry data, who receives it, how to withdraw consent and how to contact us about your personal information.",
    label: "Privacy",
    image: "privacy",
  },
  "/terms/": {
    title: "Terms of Use | SJD Tradehouse",
    description:
      "Terms for using the SJD Tradehouse website, requesting indicative quotes and understanding separate service and sale agreements.",
    label: "Terms",
    image: "terms",
  },
  "/our-role/": {
    title: "Our Role & Disclosed Fees | SJD Tradehouse",
    description:
      "SJD acts as a sourcing agent and facilitator. Buyers contract with and pay suppliers directly. Both sides agree our service fees in writing.",
    label: "Our role",
    image: "role",
  },
  "/thank-you/": {
    title: "Enquiry Status | SJD Tradehouse",
    description:
      "View the status and reference for your SJD Tradehouse enquiry.",
    label: "Enquiry status",
    image: "thanks",
  },
  "/404/": {
    title: "Page Not Found | SJD Tradehouse",
    description:
      "Find the SJD Tradehouse product, sourcing information or enquiry page you need.",
    label: "Page not found",
    image: "not-found",
  },
};

export const steps = [
  {
    title: "Tell us what you need",
    short: "Your requirement",
    text: "Send a request for quotation (RFQ): product, grade, volume, destination port and arrival month.",
  },
  {
    title: "Agree the service terms",
    short: "Protection first",
    text: "Buyer and supplier each sign our fee and non-circumvention agreement before introductions.",
  },
  {
    title: "Pre-check compliance",
    short: "Documents checked",
    text: "A licensed customs broker (CHA) checks documents and label artwork against Indian requirements before the order.",
  },
  {
    title: "Contract directly",
    short: "Direct contract",
    text: "Buyer and supplier sign the sale contract. The buyer is the importer of record under their own licences.",
  },
  {
    title: "Open the letter of credit",
    short: "Direct LC payment",
    text: "The buyer opens a letter of credit (LC) in the supplier’s favour. Goods payments never pass through SJD.",
  },
  {
    title: "Inspect before loading",
    short: "Independent checks",
    text: "An independent agency inspects and lab-tests every container. A passing certificate is a required LC document.",
  },
  {
    title: "Ship and clear",
    short: "One point of contact",
    text: "SJD coordinates the supplier, inspector, shipping line and the buyer’s CHA through customs clearance.",
  },
  {
    title: "Complete the service fees",
    short: "Disclosed fees",
    text: "Both sides pay the agreed service fee in stages. The buyer’s final half is due on delivery; the supplier’s at loading.",
  },
];

export const faqs = [
  [
    "Who is the importer of record?",
    "You, the buyer. You use your own Importer Exporter Code (IEC) and Food Safety and Standards Authority of India (FSSAI) import licence. The sale contract is directly between you and the origin supplier.",
  ],
  [
    "Who receives my payment for the goods?",
    "The supplier, through a letter of credit (LC) issued by your bank. SJD does not receive or hold that money. Our separately agreed service fee is paid to SJD.",
  ],
  [
    "What happens if a container fails inspection?",
    "It does not proceed to loading under our agreed process. The supplier must resolve the issue and arrange reinspection. A passing independent inspection certificate must be specified in the LC. Banks examine documents, so the wording and acceptance criteria must be agreed with your bank before the LC opens.",
  ],
  [
    "What do you charge, and when?",
    "Both buyer and supplier pay a service fee disclosed in writing before the order. The buyer pays half at order confirmation and half on delivery. The supplier pays half when the buyer’s LC opens and half at loading. There is no markup on the goods.",
  ],
  [
    "What is the minimum order?",
    "Egyptian Medjool dates are sourced by one 20 metric tonne (MT) container. Tell us your grade, pack and delivery month so we can check the right lot.",
  ],
  [
    "How are suppliers audited?",
    "We review supplier identity, export capability, food-safety documentation, packing-house conditions, references and samples. The final documented criteria are [[confirmed supplier audit criteria]]. Supplier identities are shared after the service agreements are signed.",
  ],
  [
    "How long does delivery take?",
    "Delivery time runs from LC opening and depends on the lot, the inspection schedule and the sailing. The expected period is [[lead time in weeks]]. Your quote confirms the lot, inspection schedule, sailing and destination before you commit.",
  ],
  [
    "Which Indian ports do you serve?",
    "Quotes are cost, insurance and freight (CIF) to a named Indian port. The first product is quoted CIF [[Nhava Sheva / Mundra — confirm port]]. Ask us about your required destination; availability is confirmed in the quote.",
  ],
  [
    "Do you handle customs clearance?",
    "SJD coordinates with your licensed customs broker (CHA). The CHA handles filings and clearance; you remain the importer. Documents and labels are pre-checked to reduce rejection risk, while authorities retain their inspection and clearance powers.",
  ],
  [
    "Can SJD import on my behalf?",
    "An importer-of-record service is planned, but is not available today. You can register interest through our contact form. An enquiry is not a booking or confirmation of that future service.",
  ],
];

// [label, value, wording shown while the value is still a [[placeholder]]]
export const specs = [
  ["Variety", "Medjool dates", ""],
  ["Country of origin", "Egypt", ""],
  ["Origin region", "[[origin region]]", "Confirmed with your quote"],
  ["Grade", "[[grade]]", "Agreed per order"],
  ["Size", "[[g/fruit or count/kg]]", "Agreed per order"],
  ["Moisture", "[[moisture specification]]", "Agreed per order"],
  ["Packing", "[[carton weight and inner pack]]", "To your requirement"],
  ["Shelf life", "[[shelf life]]", "Confirmed per lot"],
  ["Storage", "[[storage conditions]]", "Confirmed per lot"],
  [
    "Harvest window",
    "[[harvest window; confirm Sep–Nov]]",
    "Confirmed per season",
  ],
  ["Minimum order", "One 20 metric tonne (MT) container", ""],
  [
    "Incoterm",
    "Cost, insurance and freight (CIF) [[Nhava Sheva / Mundra]]",
    "Cost, insurance and freight (CIF) to a named Indian port",
  ],
  [
    "Payment",
    "Letter of credit (LC); [[confirm LC at sight]]",
    "Letter of credit (LC), direct to the supplier",
  ],
  ["Lead time", "[[lead time from LC opening]]", "Confirmed with your quote"],
];
export const documents = [
  "Commercial invoice",
  "Packing list",
  "Bill of lading",
  "Certificate of origin",
  "Phytosanitary certificate",
  "Fumigation certificate, where required",
  "Health certificate, where required",
  "Independent inspection and lab report",
  "Insurance document for the agreed CIF shipment [[confirm LC requirements]]",
];
export const inspection = [
  "Size count and grade",
  "Moisture",
  "Defects and skin separation",
  "Infestation and foreign matter",
  "Pesticide residues against applicable Food Safety and Standards Authority of India (FSSAI) limits",
  "Microbiology",
];
export const roles = [
  [
    "Buyer",
    "Confirms specification, signs the sale contract, holds import licences, opens the LC and appoints a CHA.",
  ],
  [
    "Supplier",
    "Supplies and packs the agreed lot, prepares documents and arranges shipment under the sale contract.",
  ],
  [
    "SJD",
    "Sources, coordinates checks and keeps both sides informed from enquiry to clearance.",
  ],
  [
    "Independent inspector",
    "Inspects and lab-tests each container before loading against agreed acceptance criteria.",
  ],
  [
    "Licensed CHA",
    "Pre-checks documents and labels, advises on requirements and handles customs clearance for the buyer.",
  ],
  [
    "Bank",
    "Issues or advises the LC and examines the presented documents against its terms.",
  ],
];
