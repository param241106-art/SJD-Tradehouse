import { useState } from "react";
import {
  Globe2,
  ClipboardCheck,
  FileCheck2,
  Landmark,
  MapPin,
  Mail,
  Phone,
  MessageCircle,
  Sprout,
} from "lucide-react";
import {
  company,
  documents,
  heritage,
  inspection,
  roles,
  specs,
} from "@/data/content";
import { confirmed, fact, isPending } from "@/lib/facts";
import { asset, href, track } from "@/lib/site";
import {
  Button,
  CheckList,
  Eyebrow,
  FAQ,
  FeeBlock,
  FinalCTA,
  MoneyFlow,
  PageIntro,
  Star,
  Timeline,
} from "@/components/UI";
import { EnquiryForm } from "@/components/EnquiryForm";

/** "Reply within …" only once the reply promise has been agreed. */
function ReplyTime() {
  return isPending(company.responseTime) ? null : (
    <p>Reply within {company.responseTime}.</p>
  );
}

/** A note that only appears when at least one sentence is confirmed. */
function ConfirmedNote({ text }: { text: string }) {
  const shown = confirmed(text);
  return shown ? <p className="note">{shown}</p> : null;
}

export function BuyersPage() {
  return (
    <>
      <PageIntro eyebrow="For buyers" title="A direct source. A clear import.">
        <p>
          Egyptian Medjool dates for Indian importers, wholesalers, processors
          and retail packers. You make the buying decision. We coordinate the
          deal.
        </p>
      </PageIntro>
      <section className="section">
        <div className="container two-col">
          <div className="reveal">
            <Eyebrow>START WITH THE LANDED COST</Eyebrow>
            <h2>
              Know what your next
              <br />
              <em>container will cost.</em>
            </h2>
            <p>
              Buying from the packer removes trading layers. We help you compare
              the quoted cost, insurance and freight (CIF) with duties, taxes,
              port charges, clearance, inland transport and our separate fee.
            </p>
            <p>
              Send your current ₹/kg if you want a like-for-like comparison. We
              do not publish savings figures before completed deliveries support
              them.
            </p>
            <Button>Get a quote for your requirement</Button>
          </div>
          <aside className="paper-card reveal">
            <h3>What you get with SJD</h3>
            <CheckList
              items={[
                "Audited suppliers, with identity and capability checked.",
                "Independent inspection and lab testing for every container.",
                "A passing certificate specified in the letter of credit (LC).",
                "Documents and labels pre-checked by a licensed customs broker (CHA).",
                "Your goods payment goes directly to the supplier.",
                "One point of contact from enquiry to clearance.",
                "Half our service fee payable on delivery.",
              ]}
            />
          </aside>
        </div>
      </section>
      <section className="section tinted">
        <div className="container">
          <div className="section-heading reveal">
            <div>
              <Eyebrow>BEFORE THE FIRST ORDER</Eyebrow>
              <h2>
                You bring the import credentials.
                <br />
                <em>We coordinate the rest.</em>
              </h2>
            </div>
          </div>
          <div className="three-col info-cards">
            <article className="reveal">
              <span className="icon-ring">
                <FileCheck2 size={22} strokeWidth={1.4} />
              </span>
              <h3>Your IEC</h3>
              <p>A valid Importer Exporter Code (IEC) in the buyer’s name.</p>
            </article>
            <article className="reveal">
              <span className="icon-ring">
                <ClipboardCheck size={22} strokeWidth={1.4} />
              </span>
              <h3>Your food import licence</h3>
              <p>
                A valid Food Safety and Standards Authority of India (FSSAI)
                import licence.
              </p>
            </article>
            <article className="reveal">
              <span className="icon-ring">
                <Landmark size={22} strokeWidth={1.4} />
              </span>
              <h3>Your issuing bank</h3>
              <p>
                A bank that can issue the agreed LC in the supplier’s favour.
              </p>
            </article>
          </div>
          <p className="small-note">
            Still applying? Tell us in your enquiry. The required licences must
            be in place before you import.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-heading reveal">
            <div>
              <Eyebrow>YOUR ORDER, STEP BY STEP</Eyebrow>
              <h2>
                A process <em>you can follow.</em>
              </h2>
            </div>
            <p>
              Expected LC-to-delivery timeline:
              <br />
              <strong>
                {fact("[[lead time in weeks]]", "Set out in your quote")}
              </strong>
              <br />
              Confirmed for your lot and sailing.
            </p>
          </div>
          <Timeline />
          <p className="note">
            We check the supplier, agreed grade and packing, inspection
            criteria, shipping documents and India label artwork. Pre-checks
            reduce rejection risk; they do not replace checks by Indian
            authorities.
          </p>
        </div>
      </section>
      <section className="section tinted">
        <div className="container">
          <FeeBlock />
        </div>
      </section>
      <section className="section">
        <div className="container faq-grid">
          <div className="faq-intro">
            <Eyebrow>BUYING WITH CONFIDENCE</Eyebrow>
            <h2>
              Questions before
              <br />
              <em>your first order?</em>
            </h2>
          </div>
          <FAQ />
        </div>
      </section>
      <FinalCTA />
    </>
  );
}

const auditCriteria = "[[confirm the checks listed here]]";
const supplierList = "[[confirm approved Egyptian Medjool supplier list]]";

export function SuppliersPage() {
  return (
    <>
      <PageIntro
        eyebrow="For suppliers"
        title="Your product. A route into India."
      >
        <p>
          For origin packers and exporters ready to work with verified Indian
          buyers, independent inspection and direct letter of credit (LC)
          payment.
        </p>
        <div className="button-row">
          <Button to="/suppliers/apply/">Become a supplier</Button>
          <Button secondary to="/how-it-works/">
            See the process
          </Button>
        </div>
      </PageIntro>
      <section className="section">
        <div className="container three-col info-cards">
          <article className="reveal">
            <span className="icon-ring">
              <Globe2 size={22} strokeWidth={1.4} />
            </span>
            <h2>Serious Indian enquiries</h2>
            <p>
              We check the buyer’s Goods and Services Tax Identification Number
              (GSTIN) and Importer Exporter Code (IEC) before progressing the
              deal.
            </p>
          </article>
          <article className="reveal">
            <span className="icon-ring">
              <FileCheck2 size={22} strokeWidth={1.4} />
            </span>
            <h2>Prepare for India early</h2>
            <p>
              Labels, food import requirements and plant quarantine documents
              are reviewed before the order, reducing avoidable rework and
              claims.
            </p>
          </article>
          <article className="reveal">
            <span className="icon-ring">
              <Landmark size={22} strokeWidth={1.4} />
            </span>
            <h2>Direct, documented payment</h2>
            <p>
              The buyer’s LC is in your favour. You contract with the buyer and
              receive their goods payment directly.
            </p>
          </article>
        </div>
      </section>
      <section className="section tinted">
        <div className="container two-col">
          <div className="reveal">
            <Eyebrow>SUPPLIER ONBOARDING</Eyebrow>
            <h2>
              A good product needs
              <br />
              <em>a clear paper trail.</em>
            </h2>
            <p>
              We start with Egyptian Medjool packers. Approval depends on an
              audit and sample review. Applying does not mean a supplier is
              approved or an order is confirmed.
            </p>
            {!isPending(auditCriteria) && (
              <p>Proposed audit criteria: {auditCriteria}.</p>
            )}
          </div>
          <div className="paper-card reveal">
            <h3>What we look for</h3>
            <CheckList
              items={[
                "Valid export licence and verifiable business identity.",
                "Relevant food-safety certification [[accepted schemes]].",
                "Packing-house visit or documented video audit.",
                "Export references and approved samples.",
                "Agreed specifications, traceability and packing controls.",
                "Acceptance of third-party inspection and laboratory testing.",
                "Acceptance of LC payment and written service terms.",
              ]}
            />
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container two-col">
          <div className="reveal">
            <Eyebrow>INDIA REQUIREMENTS</Eyebrow>
            <h2>
              Check the details
              <br />
              <em>before the order.</em>
            </h2>
            <p>
              A licensed customs broker (CHA) reviews the document set and label
              artwork against Food Safety and Standards Authority of India
              (FSSAI) and applicable plant quarantine requirements.
            </p>
            <p>
              At import, food must have at least 60% of its shelf life or three
              months remaining, whichever is less. The CHA confirms the
              applicable requirements for the actual consignment.
            </p>
            <a className="text-link" href={href("/how-it-works/#documents")}>
              See the document checklist
            </a>
          </div>
          <aside className="paper-card dark-card on-dark reveal">
            <Eyebrow>YOUR SERVICE FEE</Eyebrow>
            <h2>
              Agreed before
              <br />
              <em>the introduction.</em>
            </h2>
            <p>Both sides pay SJD a disclosed service fee.</p>
            <p className="fee-milestones">
              <strong>Half when the buyer’s LC opens.</strong>
              <strong>Half at loading.</strong>
            </p>
            <p>
              The written agreement sets the amount, milestones and treatment of
              a cancelled or failed order.
            </p>
            <Button to="/suppliers/apply/">Apply to supply</Button>
          </aside>
        </div>
      </section>
      <FinalCTA
        eyebrow="BUILD A WORKING RELATIONSHIP"
        title={
          <>
            Let’s start
            <br />
            <em>with your product.</em>
          </>
        }
        text="Share your grades, packing, capacity and export experience."
        label="Become a supplier"
        to="/suppliers/apply/"
      />
    </>
  );
}

export function ProcessPage() {
  return (
    <>
      <PageIntro
        eyebrow="How it works"
        title="One desk. Every step accounted for."
      >
        <p>
          You buy directly from the supplier. We coordinate the checks,
          paperwork and people that get your container from origin through
          Indian customs.
        </p>
      </PageIntro>
      <section className="section">
        <div className="container">
          <div className="section-heading reveal">
            <div>
              <Eyebrow>THE EIGHT STEPS</Eyebrow>
              <h2>
                From enquiry <em>to clearance.</em>
              </h2>
            </div>
          </div>
          <Timeline />
          <figure className="logistics-photo on-dark reveal">
            <img
              src={asset("images/Shipping.webp")}
              width="612"
              height="410"
              loading="lazy"
              alt="A dockside crane lifting a shipping container onto a cargo vessel"
            />
            <figcaption>
              <Eyebrow>ORIGIN TO DESTINATION</Eyebrow>
              <h2>
                One person keeping
                <br />
                <em>the moving parts together.</em>
              </h2>
              <p>Supplier. Inspector. Shipping line. Your customs broker.</p>
              <small>
                Illustrative port photograph. No carrier affiliation implied.
              </small>
            </figcaption>
          </figure>
        </div>
      </section>
      <section className="section tinted">
        <div className="container">
          <div className="section-heading reveal">
            <div>
              <Eyebrow>RESPONSIBILITIES, IN WRITING</Eyebrow>
              <h2>
                Who <em>does what.</em>
              </h2>
            </div>
          </div>
          <div className="table-wrap reveal">
            <table>
              <caption>Responsibilities for each sourcing transaction</caption>
              <thead>
                <tr>
                  <th scope="col">Party</th>
                  <th scope="col">Responsibility</th>
                </tr>
              </thead>
              <tbody>
                {roles.map(([a, b]) => (
                  <tr key={a}>
                    <th scope="row">{a}</th>
                    <td>{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container two-col">
          <div className="reveal">
            <Eyebrow>QUALITY BEFORE LOADING</Eyebrow>
            <h2>
              Check the container.
              <br />
              <em>Test the lot.</em>
            </h2>
            <p>
              Every container is independently inspected and lab-tested against
              the specification agreed by buyer and supplier. For dates, the
              proposed scope includes:
            </p>
            <CheckList items={inspection} />
            <ConfirmedNote text="[[Confirm sampling plan, methods, limits and acceptance criteria with the inspection agency]]. The selected agency is [[confirmed independent agency]]." />
          </div>
          <div id="documents" className="reveal">
            <Eyebrow>THE DOCUMENT SET</Eyebrow>
            <h2>
              A checklist before
              <br />
              <em>a commitment.</em>
            </h2>
            <p>
              The licensed customs broker (CHA) checks applicability and the
              bank checks the proposed letter of credit (LC) document
              conditions.
            </p>
            <CheckList items={documents} />
            <p>
              Label artwork must meet Food Safety and Standards Authority of
              India (FSSAI) requirements. The CHA confirms current rules and any
              shipment-specific documents before the order.
            </p>
          </div>
        </div>
      </section>
      <section className="section tinted">
        <div className="container">
          <div className="section-heading reveal">
            <div>
              <Eyebrow>FOLLOW THE MONEY</Eyebrow>
              <h2>
                Direct payment.
                <br />
                <em>Separate service fees.</em>
              </h2>
            </div>
          </div>
          <MoneyFlow />
          <div className="note">
            <strong>Make the inspection condition explicit.</strong>
            <p>
              The LC must require a passing independent inspection certificate
              tied to the agreed specification and lot. A failed lot cannot
              provide that certificate under the agreed process. Banks examine
              documents, not the goods themselves. Any discrepancy or proposed
              waiver must be considered with the buyer’s bank.
            </p>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <FeeBlock />
        </div>
      </section>
      <FinalCTA />
    </>
  );
}

const productRecords = [
  {
    name: "Egyptian Medjool dates",
    category: "Dates",
    status: "Available now",
    origin: "Egypt",
    grade: fact("[[grade / size]]", "Agreed per order"),
    pack: fact("[[packing]]", "To your requirement"),
    to: "/products/egyptian-medjool-dates/",
  },
];
export function ProductsPage() {
  const [status, setStatus] = useState("All");
  const [category, setCategory] = useState("All categories");
  const records = productRecords.filter(
    (p) =>
      (status === "All" || p.status === status) &&
      (category === "All categories" || p.category === category),
  );
  return (
    <>
      <PageIntro eyebrow="Products" title="Start with the right product.">
        <p>
          Egyptian Medjool is our first focus, by the 20 metric tonne (MT)
          container. Other requirements are assessed individually, with supplier
          auditing before a deal progresses.
        </p>
      </PageIntro>
      <section className="section">
        <div className="container">
          <div className="filters">
            <div className="filter-tabs" aria-label="Filter by availability">
              {["All", "Available now", "On request"].map((s) => (
                <button
                  type="button"
                  key={s}
                  aria-pressed={status === s}
                  onClick={() => setStatus(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            <label>
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>All categories</option>
                {[...new Set(productRecords.map((p) => p.category))].map(
                  (c) => (
                    <option key={c}>{c}</option>
                  ),
                )}
              </select>
            </label>
          </div>
          <div className="catalog-grid" aria-live="polite">
            {records.map((p) => (
              <article className="product-card" key={p.name}>
                <a href={href(p.to)} tabIndex={-1} aria-hidden="true">
                  <img
                    src={asset("images/Medjool_Dates.webp")}
                    alt="Whole Medjool dates with rich brown skins"
                    width="760"
                    height="507"
                    loading="lazy"
                  />
                </a>
                <div className="product-card-body">
                  <span className="status-tag">{p.status}</span>
                  <h2>
                    <a href={href(p.to)}>{p.name}</a>
                  </h2>
                  <dl>
                    <div>
                      <dt>Origin</dt>
                      <dd>{p.origin}</dd>
                    </div>
                    <div>
                      <dt>Grade / size</dt>
                      <dd>{p.grade}</dd>
                    </div>
                    <div>
                      <dt>Pack</dt>
                      <dd>{p.pack}</dd>
                    </div>
                    <div>
                      <dt>Minimum order</dt>
                      <dd>20 MT container</dd>
                    </div>
                  </dl>
                  <div className="button-row">
                    <Button to="/rfq/?product=Egyptian%20Medjool%20dates">
                      Request a quote
                    </Button>
                    <a className="text-link" href={href(p.to)}>
                      View specifications
                    </a>
                  </div>
                </div>
              </article>
            ))}
            {status !== "Available now" && category === "All categories" && (
              <article className="request-card on-dark">
                <div className="request-icon">
                  <Sprout size={34} strokeWidth={1.2} />
                </div>
                <span className="status-tag neutral">On request</span>
                <h2>
                  Tell us what
                  <br />
                  <em>you need.</em>
                </h2>
                <p>
                  Have another food sourcing requirement? Share the product,
                  specification and volume. Availability depends on finding and
                  auditing a suitable supplier.
                </p>
                <Button secondary to="/rfq/?product=Other%20food%20requirement">
                  Send your requirement
                </Button>
              </article>
            )}
            {!records.length && category !== "All categories" && (
              <p className="empty-state">
                No products match this filter. Choose “All” to see Egyptian
                Medjool dates.
              </p>
            )}
          </div>
          <p className="small-note">
            {isPending(supplierList)
              ? "Supplier identities are shared after the service agreements are signed."
              : `Named audited supplier list: ${supplierList}.`}{" "}
            No other category is presented as available.
          </p>
        </div>
      </section>
      <FinalCTA />
    </>
  );
}

export function ProductPage() {
  return (
    <>
      <section className="product-hero on-dark">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <a href={href("/")}>Home</a>
            <Star />
            <a href={href("/products/")}>Products</a>
            <Star />
            <span>Egyptian Medjool</span>
          </nav>
          <div className="two-col">
            <div className="product-hero-image">
              <div className="arch">
                <img
                  src={asset("images/Medjool_Dates.webp")}
                  alt="Close-up of whole Medjool dates showing their wrinkled skins"
                  width="760"
                  height="507"
                  fetchPriority="high"
                />
              </div>
              <span className="photo-note">
                Product photograph · final grade confirmed per lot
              </span>
            </div>
            <div className="product-hero-copy">
              <Eyebrow>EGYPT / DATES</Eyebrow>
              <span className="status-tag">Available now</span>
              <h1>
                Egyptian
                <br />
                <em>Medjool dates.</em>
              </h1>
              <p className="lead">
                Origin-direct sourcing for Indian bulk buyers. A defined lot, an
                agreed specification and independent checks before loading.
              </p>
              <div className="product-callout">
                <strong>20 MT</strong>
                <span>
                  Metric tonnes
                  <br />
                  One full container
                </span>
              </div>
              <p>
                Cost, insurance and freight (CIF) to{" "}
                {fact("[[Nhava Sheva / Mundra]]", "a named Indian port")}.
                Payment by letter of credit (LC), directly to the supplier.
              </p>
              <a className="button" href="#product-rfq">
                <span>Get today’s CIF quote</span>
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container two-col spec-layout">
          <div className="reveal">
            <Eyebrow>AGREE THE DETAIL</Eyebrow>
            <h2>
              The specification
              <br />
              <em>comes first.</em>
            </h2>
            <p>
              Each order is agreed against a written specification. These
              details are confirmed with the audited supplier before you place
              the order.
            </p>
            <p>
              For dates wholesale buyers in Mumbai and Vashi, we can help
              compare the CIF offer with the full landed cost in ₹/kg. Your
              quote confirms the destination and charges.
            </p>
          </div>
          <div className="table-wrap spec-sheet reveal">
            <table className="spec-table">
              <caption>Egyptian Medjool product specification</caption>
              <tbody>
                {specs.map(([k, v, pending]) => (
                  <tr key={k}>
                    <th scope="row">{k}</th>
                    <td className={isPending(v) ? "pending" : ""}>
                      {fact(v, pending)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="section tinted">
        <div className="container two-col">
          <div className="reveal">
            <Eyebrow>INSPECTION & LAB TESTING</Eyebrow>
            <h2>
              Every container.
              <br />
              <em>Before loading.</em>
            </h2>
            <CheckList items={inspection} />
            <ConfirmedNote text="[[Confirm sampling plan, test methods and acceptance limits with inspection agency]]. A passing inspection certificate must be included in the LC document conditions." />
          </div>
          <div className="reveal">
            <Eyebrow>DOCUMENTS</Eyebrow>
            <h2>
              Prepared for
              <br />
              <em>the Indian port.</em>
            </h2>
            <CheckList items={documents} />
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="compliance-note reveal">
            <span className="icon-ring">
              <FileCheck2 size={24} strokeWidth={1.4} />
            </span>
            <div>
              <h2>India compliance, checked up front.</h2>
              <p>
                A licensed customs broker (CHA) reviews the full document set
                and label artwork before the order. Labels must meet Food Safety
                and Standards Authority of India (FSSAI) requirements. At
                import, at least 60% of shelf life or three months must remain,
                whichever is less.
              </p>
              <p>
                Pre-checks reduce rejection risk. Clearance remains subject to
                the relevant authorities.{" "}
                <a href="https://www.fssai.gov.in/upload/uploadfiles/files/Food%20Imports%20Manual.pdf">
                  Read the FSSAI food imports manual
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
      <section id="product-rfq" className="section tinted">
        <div className="container form-layout">
          <div className="form-aside">
            <Eyebrow>YOUR LOT. YOUR QUOTE.</Eyebrow>
            <h2>
              Get today’s <em>CIF quote.</em>
            </h2>
            <p>
              Tell us the grade, volume and arrival month. The product is
              already selected.
            </p>
            <p>RFQ means request for quotation. MT means metric tonnes.</p>
          </div>
          <EnquiryForm kind="rfq" product="Egyptian Medjool dates" />
        </div>
      </section>
    </>
  );
}

const companyFacts = [
  ["Legal name", "[[legal entity name]]"],
  ["Established", "[[founding date]]"],
  ["Corporate Identity Number (CIN)", "[[CIN, if applicable]]"],
  ["Importer Exporter Code (IEC)", "[[SJD IEC, if held]]"],
  ["Goods and Services Tax Identification Number (GSTIN)", "[[GSTIN]]"],
  ["Udyam", "[[Udyam registration, if held]]"],
  [
    "Food Safety and Standards Authority of India (FSSAI)",
    "[[SJD FSSAI licence, if held]]",
  ],
  ["Other credentials", "[[certificates held, issuer and number; or none]]"],
];

export function AboutPage() {
  const registered = companyFacts.filter(([, v]) => !isPending(v));
  const address = "[[Full Rohtak correspondence address]]";
  return (
    <>
      <PageIntro eyebrow="About" title="Good sourcing starts with clarity.">
        <p>
          SJD TRADEHOUSE is a sourcing and procurement desk in Rohtak, Haryana.
          We connect Indian food buyers with audited origin suppliers and
          coordinate each deal from enquiry to customs clearance.
        </p>
      </PageIntro>
      <section className="section">
        <div className="container two-col about-story">
          <div className="reveal">
            <Eyebrow>WHY SJD EXISTS</Eyebrow>
            <h2>
              Make origin buying
              <br />
              <em>easier to understand.</em>
            </h2>
            <p>
              Layers of trading, unclear specifications and late document checks
              make it hard to compare an import with a local purchase.
            </p>
            <p>
              SJD brings the supplier, buyer, independent inspector and licensed
              customs broker (CHA) into one coordinated process. The buyer owns
              the import decision and contracts directly with the supplier.
            </p>
            <p>
              We start with Egyptian Medjool dates. We grow only as suitable
              suppliers and repeatable checks are in place.
            </p>
            <Button to="/our-role/">Understand our role</Button>
          </div>
          <figure className="heritage-print reveal">
            <span className="frame">
              <img
                src={asset(heritage.print)}
                width="960"
                height="760"
                alt={heritage.alt}
                loading="lazy"
              />
            </span>
            <figcaption>
              <strong>{heritage.caption}</strong>
              <span>{heritage.credit}</span>
            </figcaption>
          </figure>
        </div>
      </section>
      <section className="section tinted">
        <div className="container two-col">
          <div className="reveal">
            <Eyebrow>COMPANY FACTS</Eyebrow>
            <h2>
              A desk you can
              <br />
              <em>put a name to.</em>
            </h2>
            <p>Based in {company.location}.</p>
            {!isPending(address) && <p>{address}</p>}
          </div>
          <div className="table-wrap reveal">
            <table>
              <caption>SJD Tradehouse company details</caption>
              <tbody>
                {[
                  ["Base", company.location],
                  ["Email", company.email],
                  ["India contact", company.phoneDisplay],
                  ["WhatsApp", company.whatsappDisplay],
                  ...registered,
                ].map(([a, b]) => (
                  <tr key={a}>
                    <th scope="row">{a}</th>
                    <td>{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {registered.length > 0 && (
              <p className="small-note">
                CIN: Corporate Identity Number. IEC: Importer Exporter Code.
                GSTIN: Goods and Services Tax Identification Number. FSSAI:
                Food Safety and Standards Authority of India. Buyer import
                licences remain the buyer’s responsibility.
              </p>
            )}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container three-col info-cards values">
          <article className="reveal">
            <span className="value-number">I</span>
            <h2>Quality first.</h2>
            <p>
              Agree the specification. Inspect and test the lot. Resolve a
              failed check before loading.
            </p>
          </article>
          <article className="reveal">
            <span className="value-number">II</span>
            <h2>Real counterparties.</h2>
            <p>
              Audited suppliers and checked buyer credentials. No invented leads
              or unsupported endorsements.
            </p>
          </article>
          <article className="reveal">
            <span className="value-number">III</span>
            <h2>Disclosed fees.</h2>
            <p>
              Both sides know what SJD earns and when. Service terms are agreed
              before introductions.
            </p>
          </article>
        </div>
      </section>
      <FinalCTA />
    </>
  );
}

export function ContactPage() {
  const address = "[[Full Rohtak address]]";
  const hours = "[[working hours and time zone]]";
  return (
    <>
      <PageIntro eyebrow="Contact" title="Talk to the sourcing desk.">
        <p>
          For a quote, a supplier introduction or a practical question about how
          the process works.
        </p>
      </PageIntro>
      <section className="section">
        <div className="container form-layout">
          <div className="contact-details">
            <div>
              <Mail strokeWidth={1.4} />
              <h2>Email</h2>
              <a href={"mailto:" + company.email}>{company.email}</a>
            </div>
            <div>
              <Phone strokeWidth={1.4} />
              <h2>India contact</h2>
              <a
                href={"tel:" + company.phone}
                onClick={() => track("Phone Click")}
              >
                {company.phoneDisplay}
              </a>
            </div>
            <div>
              <MessageCircle strokeWidth={1.4} />
              <h2>WhatsApp contact</h2>
              <a
                href={company.whatsapp}
                onClick={() => track("WhatsApp Click")}
              >
                {company.whatsappDisplay}
              </a>
            </div>
            <div>
              <MapPin strokeWidth={1.4} />
              <h2>Rohtak, Haryana, India</h2>
              {(!isPending(address) || !isPending(hours)) && (
                <p>
                  {!isPending(address) && address}
                  {!isPending(address) && !isPending(hours) && <br />}
                  {!isPending(hours) && <>Hours: {hours}</>}
                </p>
              )}
              <a
                className="text-link"
                href="https://www.google.com/maps/search/?api=1&query=Rohtak%2C%20Haryana%2C%20India"
                target="_blank"
                rel="noreferrer"
              >
                View Rohtak on the map
              </a>
            </div>
          </div>
          <div className="contact-form">
            <h2>
              Send <em>a message.</em>
            </h2>
            <p>
              Looking for a price?{" "}
              <a href={href("/rfq/")}>Use the quote form</a> to send the
              specification.
            </p>
            <EnquiryForm kind="contact" />
          </div>
        </div>
      </section>
      <section className="section tinted">
        <div className="container map-layout">
          <div className="reveal">
            <Eyebrow>OUR BASE</Eyebrow>
            <h2>
              Rohtak.
              <br />
              <em>Connected to origin.</em>
            </h2>
            <p>
              Our sourcing desk is based in Haryana, India. Contact numbers do
              not indicate additional offices.
            </p>
          </div>
          <iframe
            className="contact-map"
            title="Map showing Rohtak city, Haryana, India; exact office location pending"
            src="https://maps.google.com/maps?q=Rohtak%2CHaryana%2CIndia&z=11&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </>
  );
}

export function FAQPage() {
  return (
    <>
      <PageIntro eyebrow="FAQ" title="The details, made clear.">
        <p>What to know before you source through SJD.</p>
      </PageIntro>
      <section className="section">
        <div className="container narrow">
          <FAQ all />
          <div className="note future-note">
            <h2>Interested in a future service?</h2>
            <p>
              Importer-of-record support and new categories are planned, not
              available today. Register interest and tell us what you would
              need.
            </p>
            <Button
              secondary
              to="/contact/?topic=Future%20importer-of-record%20service"
            >
              Register interest
            </Button>
          </div>
        </div>
      </section>
      <FinalCTA />
    </>
  );
}

export function QuotePage() {
  return (
    <>
      <PageIntro
        eyebrow="Request a quote"
        title="Let’s price your next container."
      >
        <p>
          Send a request for quotation (RFQ). Start with the product and
          destination; we’ll follow up with the details needed for a cost,
          insurance and freight (CIF) offer.
        </p>
      </PageIntro>
      <section className="section">
        <div className="container form-layout quote-layout">
          <aside className="form-aside">
            <Eyebrow>BEFORE YOU START</Eyebrow>
            <h2>
              A few details.
              <br />
              <em>A useful quote.</em>
            </h2>
            <CheckList
              items={[
                "Product, grade and packing.",
                "Quantity in metric tonnes (MT).",
                "Destination port and target arrival month.",
                "Your company and import-licence status.",
              ]}
            />
            <div className="note">
              <strong>You remain the importer.</strong>
              <p>
                You need your own Importer Exporter Code (IEC), Food Safety and
                Standards Authority of India (FSSAI) import licence and a bank
                that issues letters of credit (LC).
              </p>
            </div>
            <p>
              CIF means cost, insurance and freight to the named port. Landed
              cost also includes applicable duties, taxes and local charges.
            </p>
            <ReplyTime />
            <a
              className="text-link"
              href={company.whatsapp}
              onClick={() => track("WhatsApp Click")}
            >
              Prefer WhatsApp? Talk to us
            </a>
          </aside>
          <EnquiryForm kind="rfq" />
        </div>
      </section>
    </>
  );
}

export function ApplyPage() {
  return (
    <>
      <PageIntro eyebrow="Become a supplier" title="Introduce your business.">
        <p>
          Tell us what you pack, where you export and how you work. We’ll review
          the fit before discussing an audit or buyer introduction.
        </p>
      </PageIntro>
      <section className="section">
        <div className="container form-layout quote-layout">
          <aside className="form-aside">
            <Eyebrow>WHAT TO EXPECT</Eyebrow>
            <h2>
              A considered
              <br />
              <em>introduction.</em>
            </h2>
            <CheckList
              items={[
                "An initial review of your business and products.",
                "A documented supplier audit and sample review.",
                "Written service terms before buyer introductions.",
                "Independent pre-shipment inspection and lab testing.",
                "Direct letter of credit (LC) payment by the buyer.",
              ]}
            />
            <p>
              Both sides pay a disclosed service fee. Applying does not create a
              sales or service contract.
            </p>
            <ReplyTime />
          </aside>
          <EnquiryForm kind="supplier" />
        </div>
      </section>
    </>
  );
}

export function RolePage() {
  return (
    <>
      <PageIntro
        eyebrow="Our role"
        title="Your sourcing desk. Your direct deal."
      >
        <p>
          SJD acts as a sourcing agent and facilitator. We bring the process
          together; the buyer and supplier remain the parties to the sale.
        </p>
      </PageIntro>
      <section className="section">
        <div className="container narrow prose">
          <h2>What we coordinate</h2>
          <p>
            Supplier sourcing and auditing, buyer credential checks, commercial
            introductions, document and label pre-checks, independent
            inspection, shipment updates and coordination with the buyer’s
            licensed customs broker (CHA).
          </p>
          <h2>How the sale works</h2>
          <p>
            The sale contract is signed directly between buyer and supplier. The
            buyer is the importer of record and holds the required Importer
            Exporter Code (IEC) and Food Safety and Standards Authority of India
            (FSSAI) import licence.
          </p>
          <p>
            SJD never takes title to the goods, and never handles the buyer’s
            payment for them. The buyer pays the supplier through a letter of
            credit (LC).
          </p>
          <MoneyFlow />
          <h2>How responsibility is agreed</h2>
          <p>
            The sale contract sets the product specification, Incoterm, delivery
            terms and claims procedure. The LC sets the documentary conditions
            for payment. Independent inspectors, customs brokers, shipping lines
            and banks carry out their respective roles.
          </p>
          <p>
            Our coordination and pre-checks reduce practical risks. They do not
            remove the buyer’s import obligations or replace regulatory
            decisions.
          </p>
          <h2>Service agreements</h2>
          <p>
            Buyer and supplier each sign a service agreement covering fees and
            non-circumvention before they are introduced. Each side’s fee,
            milestones, cancellation terms and dispute terms are agreed in
            writing.
          </p>
          <p>
            Importer-of-record support is a future service and is not available
            today.{" "}
            <a
              href={href(
                "/contact/?topic=Future%20importer-of-record%20service",
              )}
            >
              Register interest
            </a>
            .
          </p>
        </div>
      </section>
      <section className="section tinted">
        <div className="container">
          <FeeBlock />
        </div>
      </section>
      <FinalCTA />
    </>
  );
}

export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  return (
    <>
      <PageIntro
        eyebrow={kind === "privacy" ? "Privacy" : "Terms"}
        title={
          kind === "privacy"
            ? "Your information, handled with care."
            : "Terms of using this website."
        }
      >
        <p>
          Effective date: [[policy effective date]] · Entity: [[legal entity
          name]]
        </p>
      </PageIntro>
      <section className="section">
        <article className="container narrow legal-copy prose">
          {kind === "privacy" ? (
            <>
              <p>
                This notice explains how SJD TRADEHOUSE handles personal data
                supplied through this website, including quotation requests,
                supplier applications and general enquiries. Contact:{" "}
                <a href={"mailto:" + company.email}>{company.email}</a>. Data
                fiduciary and grievance contact: [[legal entity and grievance
                contact details]].
              </p>
              <h2>What we collect and why</h2>
              <p>
                We collect the contact and business details you enter, including
                name, company, email, phone, city, business identifiers, product
                requirements and information about your export business. We use
                these details to respond, check the fit for a transaction,
                coordinate requested sourcing services and keep a record of the
                enquiry.
              </p>
              <p>
                Our spam protection provider processes technical information to
                check whether a submission is automated. Do not send identity
                documents, bank credentials or other sensitive material through
                the enquiry forms.
              </p>
              <h2>Your consent</h2>
              <p>
                Submitting a form requires your consent to process its
                information for the stated enquiry. It does not sign you up for
                a newsletter. You can withdraw consent by contacting us; this
                may limit our ability to respond or continue the requested
                service. Withdrawal does not affect prior lawful processing or
                required record retention.
              </p>
              <h2>Who receives information</h2>
              <p>
                Authorised SJD personnel and service providers for hosting,
                secure storage, spam protection and transactional email may
                process enquiry data. Our operational providers are [[confirm
                hosting, Supabase region, email and spam protection providers]].
              </p>
              <p>
                Relevant information may be shared with the buyer or supplier,
                inspection agency, shipping line, bank or customs broker when
                needed for a transaction you request, following agreed service
                terms. Supplier and buyer introductions take place after the
                service agreements. We do not sell enquiry data.
              </p>
              <h2>Retention and security</h2>
              <p>
                Enquiry data is retained for [[retention period and deletion
                procedure]], subject to legal record-keeping requirements.
                Access is restricted to authorised personnel and necessary
                service providers. Cross-border processing locations and
                safeguards: [[confirm provider regions and transfer
                arrangements]].
              </p>
              <h2>Your choices and requests</h2>
              <p>
                Contact us to request information about processing, correction
                or deletion of your data, withdraw consent or raise a grievance.
                Rights under India’s Digital Personal Data Protection Act, 2023
                apply as the relevant provisions commence. We also accept these
                requests as part of our operating policy. Verification may be
                needed before we act.
              </p>
              <p>
                Grievance response period: [[grievance response period]].
                Nomination and escalation process, including the applicable Data
                Protection Board route: [[confirm process]].
              </p>
              <h2>Cookies, analytics and third-party services</h2>
              <p>
                Forms use session storage for the submission reference, without
                storing the form’s contact details there. If configured,
                Plausible records aggregate page and conversion events without
                sending form contents or contact information. The site does not
                run advertising trackers.
              </p>
              <p>
                Cloudflare Turnstile is used for spam checks when configured.
                The Contact page can load an embedded Google map. WhatsApp and
                external map links open third-party services with their own
                privacy terms.
              </p>
              <h2>Business users and updates</h2>
              <p>
                This site is intended for adult business users. Please contact
                us if personal data has been supplied by a child. We may update
                this notice and will show the effective date above.
              </p>
              <p className="note">
                Policy completion required: [[confirm final privacy operations
                and legal review]]. The Act and Rules have staged commencement;
                this notice does not claim that all provisions are already in
                force.{" "}
                <a href="https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa?pageTitle=Digital-Personal-Data-Protection-Rules-2025">
                  Official DPDP Rules and commencement information
                </a>
                .
              </p>
            </>
          ) : (
            <>
              <h2>Who operates this site</h2>
              <p>
                This website is operated by SJD TRADEHOUSE, [[legal entity
                name]], at [[full registered address]]. Contact{" "}
                <a href={"mailto:" + company.email}>{company.email}</a> about
                these terms.
              </p>
              <h2>Information and enquiries</h2>
              <p>
                Website content describes our sourcing process. Product
                availability, specifications, shipping schedules and costs must
                be confirmed in a written quote. A form submission is an
                enquiry, not an order, reservation or accepted contract.
              </p>
              <h2>Separate agreements</h2>
              <p>
                SJD’s service agreements govern its sourcing and coordination
                work. The buyer and supplier sign their own sale contract. The
                buyer is the importer of record; payment for goods is made
                directly to the supplier through the agreed banking arrangement.
                See <a href={href("/our-role/")}>Our role</a>.
              </p>
              <h2>Quotes and fees</h2>
              <p>
                Quote validity, currency, Incoterm, charges and payment terms
                are specified in writing. Both sides pay disclosed SJD service
                fees agreed before the order. No price or savings figure on this
                website is a binding offer.
              </p>
              <h2>Using the website</h2>
              <p>
                Submit accurate business information and only material you are
                authorised to share. Do not misuse the forms, interfere with
                site security or attempt to access another person’s enquiry
                data.
              </p>
              <h2>Content and external services</h2>
              <p>
                Site text and branding may not be reused in a way that
                misrepresents SJD or suggests an endorsement. External sites,
                maps and messaging tools have their own terms. Their
                availability is outside SJD’s control.
              </p>
              <h2>Limitations and disputes</h2>
              <p>
                Inspection and document pre-checks do not replace official
                clearance decisions. The signed agreements set the parties’
                commercial duties, liability, cancellation rights and dispute
                procedure. Nothing here excludes rights that cannot lawfully be
                excluded.
              </p>
              <p>
                Governing law and jurisdiction: [[confirm governing law and
                jurisdiction]].
              </p>
              <h2>Changes</h2>
              <p>
                We may update these website terms. Changes do not rewrite an
                existing signed service or sale agreement.
              </p>
              <p className="note">
                [[Complete legal entity, address, effective date, jurisdiction
                and legal review before launch]].
              </p>
            </>
          )}
        </article>
      </section>
    </>
  );
}

export function ThankYouPage() {
  let receipt: null | { reference: string; emailStatus: string; kind: string } =
    null;
  try {
    receipt = JSON.parse(sessionStorage.getItem("sjd-receipt") || "null");
  } catch {
    /* No receipt available */
  }
  return (
    <>
      <PageIntro
        eyebrow="Enquiry status"
        title={
          receipt
            ? "Your enquiry is with the desk."
            : "Find your enquiry reference."
        }
      >
        <p>
          {receipt
            ? "Keep your reference for follow-up."
            : "A successful submission shows its reference here. You can also find it in your confirmation email."}
        </p>
      </PageIntro>
      <section className="section">
        <div className="container narrow receipt">
          {receipt ? (
            <>
              <span className="icon-ring receipt-icon">
                <ClipboardCheck size={28} strokeWidth={1.4} />
              </span>
              <p className="eyebrow">YOUR REFERENCE</p>
              <h2 className="reference-number">{receipt.reference}</h2>
              <p>
                {receipt.emailStatus === "sent"
                  ? "Your confirmation has been accepted by our email service. Check your inbox and spam folder."
                  : "Your enquiry is saved, but the email confirmation is still pending. Please keep this reference."}
              </p>
              <ReplyTime />
              <p>
                For follow-up, email{" "}
                <a href={"mailto:" + company.email}>{company.email}</a>.
              </p>
            </>
          ) : (
            <p>No completed submission is stored in this browser session.</p>
          )}
          <div className="button-row">
            <Button to="/products/">Explore products</Button>
            <Button secondary to="/contact/">
              Contact the desk
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

export function NotFoundPage() {
  return (
    <>
      <PageIntro
        eyebrow="Page not found"
        title="Let’s get you to the right place."
      >
        <p>This page is no longer available.</p>
        <div className="button-row">
          <Button to="/products/">Explore products</Button>
          <Button secondary>Request a quote</Button>
        </div>
      </PageIntro>
    </>
  );
}
