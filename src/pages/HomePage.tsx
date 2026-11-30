import { Globe2, ShieldCheck, FileCheck2, Moon, Ship, Sprout } from "lucide-react";
import { campaign, proof } from "@/data/content";
import { fact, isPending } from "@/lib/facts";
import { asset, href } from "@/lib/site";
import {
  Button,
  Eyebrow,
  FAQ,
  FeeBlock,
  FinalCTA,
  Seal,
  Timeline,
  TrustStrip,
  CheckList,
} from "@/components/UI";

export function HomePage() {
  return (
    <>
      <section className="hero on-dark">
        <div className="container hero-grid">
          <div className="hero-copy">
            <Eyebrow>FROM EGYPTIAN PACKERS. FOR INDIAN BUYERS.</Eyebrow>
            <h1>
              Good dates.
              <br />
              Clear terms.
              <br />
              <em>Direct from origin.</em>
            </h1>
            <p className="hero-description">
              Source Egyptian Medjool dates from audited packers. Independently
              inspected before loading. One point of contact through customs
              clearance.
            </p>
            <div className="button-row">
              <Button>Request a quote</Button>
              <Button secondary to="/for-suppliers/">
                Supply to India
              </Button>
            </div>
            <ul className="hero-ledger">
              <li>
                <strong>20 MT</strong>
                <span>Metric tonne (MT) containers</span>
              </li>
              <li>
                <strong>Direct LC</strong>
                <span>Letter of credit (LC) payment to the supplier</span>
              </li>
              <li>
                <strong>One desk</strong>
                <span>From enquiry to customs clearance</span>
              </li>
            </ul>
          </div>
          <div className="hero-visual">
            <div className="hero-arch">
              <img
                className="hero-image"
                src={asset("images/Medjool_Dates.webp")}
                alt="Close-up of whole Medjool dates with naturally wrinkled brown skins"
                width="760"
                height="507"
                fetchPriority="high"
              />
            </div>
            <div className="image-label">
              <Sprout size={14} strokeWidth={1.6} /> EGYPTIAN MEDJOOL
            </div>
            <Seal />
            <div className="inspection-note">
              <span className="inspection-icon">
                <ShieldCheck size={22} strokeWidth={1.5} />
              </span>
              <div>
                <strong>Checked before it ships.</strong>
                <span>
                  Independent inspection & lab testing on every container.
                </span>
              </div>
            </div>
            <div className="hero-route">
              <span>ORIGIN / EGYPT</span>
              <i aria-hidden="true">
                <Ship size={15} strokeWidth={1.5} />
              </i>
              <span>DESTINATION / INDIA</span>
            </div>
          </div>
        </div>
      </section>
      <TrustStrip />
      {campaign.enabled &&
        Date.now() < new Date(campaign.expires).getTime() && (
          <div className="container">
            <aside className="season-banner">
              <span className="season-icon" aria-hidden="true">
                <Moon size={19} strokeWidth={1.5} />
              </span>
              <p>
                <strong>Plan ahead for Ramadan 2027.</strong> Booking containers
                now.
                {!isPending(campaign.deadline) && (
                  <> Last orders by {campaign.deadline}.</>
                )}
              </p>
              <a
                className="text-link"
                href={href("/rfq/?arrivalMonth=2027-01")}
              >
                Discuss your arrival date
              </a>
            </aside>
          </div>
        )}
      <section className="section problem-section">
        <div className="container problem-grid">
          <div className="reveal">
            <Eyebrow>A SHORTER ROUTE TO A BETTER BUY</Eyebrow>
            <h2>
              Fewer layers.
              <br />
              <em>More clarity.</em>
            </h2>
            <p className="lead">
              Your landed cost should pay for the product and the journey. Every
              extra trading layer makes that harder to see.
            </p>
            <a className="text-link" href={href("/for-buyers/")}>
              See how we work for buyers
            </a>
          </div>
          <div className="problem-rows">
            <article className="reveal">
              <span className="icon-ring">
                <Globe2 size={22} strokeWidth={1.4} />
              </span>
              <div>
                <h3>Buy from the packer</h3>
                <p>
                  Get an origin-direct quote. Compare cost, insurance and
                  freight (CIF) with the full landed cost before you decide.
                </p>
              </div>
            </article>
            <article className="reveal">
              <span className="icon-ring">
                <ShieldCheck size={22} strokeWidth={1.4} />
              </span>
              <div>
                <h3>Know the lot before it leaves</h3>
                <p>
                  Independent inspection and lab testing, with a passing
                  certificate required in the LC.
                </p>
              </div>
            </article>
            <article className="reveal">
              <span className="icon-ring">
                <FileCheck2 size={22} strokeWidth={1.4} />
              </span>
              <div>
                <h3>Prepare for the Indian port</h3>
                <p>
                  A licensed customs broker (CHA) pre-checks documents and
                  labels to reduce rejection risk.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>
      <section className="featured-section on-dark">
        <div className="container featured-grid">
          <a
            className="featured-image reveal"
            href={href("/products/egyptian-medjool-dates/")}
          >
            <span className="frame">
              <img
                src={asset("images/Medjool_Dates.webp")}
                alt="Medjool dates shown close up for the bulk sourcing enquiry"
                width="760"
                height="507"
                loading="lazy"
              />
            </span>
            <span className="photo-note">
              Product photograph · specifications confirmed per lot
            </span>
          </a>
          <div className="featured-copy reveal">
            <Eyebrow>OUR FIRST FOCUS</Eyebrow>
            <div className="product-heading">
              <h2>
                Egyptian
                <br />
                <em>Medjool dates.</em>
              </h2>
              <span className="status-tag">Available now</span>
            </div>
            <p>
              For importers, wholesalers, processors and retail packers who want
              a clear specification and a direct route to origin.
            </p>
            <dl className="quick-specs">
              <div>
                <dt>Origin</dt>
                <dd>Egypt</dd>
              </div>
              <div>
                <dt>Minimum order</dt>
                <dd>20 MT / container</dd>
              </div>
              <div>
                <dt>Grade & size</dt>
                <dd>{fact("[[grade / size]]", "Agreed per order")}</dd>
              </div>
              <div>
                <dt>Packing</dt>
                <dd>{fact("[[packing]]", "To your requirement")}</dd>
              </div>
            </dl>
            <div className="button-row">
              <Button to="/products/egyptian-medjool-dates/">
                Explore Medjool dates
              </Button>
              <a
                className="text-link"
                href={href("/rfq/?product=Egyptian%20Medjool%20dates")}
              >
                Get today’s CIF quote
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="section process-section">
        <div className="container">
          <div className="section-heading reveal">
            <div>
              <Eyebrow>ONE DESK. THE WHOLE PROCESS.</Eyebrow>
              <h2>
                From first enquiry
                <br />
                <em>to customs clearance.</em>
              </h2>
            </div>
            <p>
              You contract with the supplier.
              <br />
              We keep the moving parts together.
            </p>
          </div>
          <Timeline compact />
          <a className="text-link" href={href("/how-it-works/")}>
            Walk through the full process
          </a>
        </div>
      </section>
      <section className="section audience-section">
        <div className="container audience-grid">
          <article className="audience-card on-dark reveal">
            <Eyebrow>FOR INDIAN BUYERS</Eyebrow>
            <h2>
              Your next container,
              <br />
              <em>with fewer unknowns.</em>
            </h2>
            <CheckList
              items={[
                "Audited origin suppliers and a direct price.",
                "Every container independently inspected and lab-tested.",
                "Half our service fee is only due on delivery.",
              ]}
            />
            <Button to="/for-buyers/">Source with SJD</Button>
          </article>
          <article className="audience-card reveal">
            <Eyebrow>FOR ORIGIN SUPPLIERS</Eyebrow>
            <h2>
              A clear route
              <br />
              <em>into India.</em>
            </h2>
            <CheckList
              items={[
                "Indian buyers with GSTIN and IEC checks.",
                "Letter of credit payment directly to you.",
                "India’s document and label requirements checked up front.",
              ]}
            />
            <Button secondary to="/for-suppliers/">
              Supply to India
            </Button>
            <p className="small-note">
              GSTIN: Goods and Services Tax Identification Number.
              <br />
              IEC: Importer Exporter Code.
            </p>
          </article>
        </div>
      </section>
      {proof.inspectionReport && proof.chaChecklist && (
        <section className="section">
          <div className="container">
            <Eyebrow>SEE THE CHECKS</Eyebrow>
            <h2>What preparation looks like.</h2>
            <div className="button-row">
              <a className="button secondary" href={proof.inspectionReport}>
                Redacted inspection report
              </a>
              <a className="button secondary" href={proof.chaChecklist}>
                CHA checklist
              </a>
            </div>
          </div>
        </section>
      )}
      <section className="section fee-section tinted">
        <div className="container">
          <FeeBlock />
        </div>
      </section>
      <section className="section faq-section">
        <div className="container faq-grid">
          <div className="faq-intro">
            <Eyebrow>BEFORE YOU ENQUIRE</Eyebrow>
            <h2>
              Clear answers.
              <br />
              <em>From the start.</em>
            </h2>
            <p>Buying through SJD, explained.</p>
            <a className="text-link" href={href("/faq/")}>
              All frequently asked questions
            </a>
          </div>
          <FAQ />
        </div>
      </section>
      <FinalCTA />
    </>
  );
}
