import {
  ArrowRight,
  Check,
  CheckCheck,
  FileCheck2,
  Landmark,
  MessageCircle,
  ShieldCheck,
  Plus,
  Minus,
} from "lucide-react";
import { type ReactNode } from "react";
import { company, faqs, heritage, steps } from "@/data/content";
import { confirmed, withoutPending } from "@/lib/facts";
import { asset, href, track } from "@/lib/site";

export const Button = ({
  children,
  to = "/rfq/",
  secondary = false,
}: {
  children: ReactNode;
  to?: string;
  secondary?: boolean;
}) => (
  <a className={"button" + (secondary ? " secondary" : "")} href={href(to)}>
    <span>{children}</span>
    {!secondary && <ArrowRight aria-hidden="true" size={16} strokeWidth={1.8} />}
  </a>
);

export const Eyebrow = ({ children }: { children: ReactNode }) => (
  <p className="eyebrow">{children}</p>
);

/** The four-point star from the SJD logo, used as a quiet divider. */
export const Star = ({ className = "" }: { className?: string }) => (
  <svg
    className={"star " + className}
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M12 0c.7 7.2 4.8 11.3 12 12-7.2.7-11.3 4.8-12 12-.7-7.2-4.8-11.3-12-12C7.2 11.3 11.3 7.2 12 0Z" />
  </svg>
);

export const Ornament = ({ className = "" }: { className?: string }) => (
  <span className={"ornament " + className} aria-hidden="true">
    <i />
    <Star />
    <i />
  </span>
);

/** Rotating seal with the tagline set around the gold monogram. */
export function Seal({ className = "" }: { className?: string }) {
  return (
    <div className={"seal " + className} aria-hidden="true">
      <svg className="seal-ring" viewBox="0 0 120 120" focusable="false">
        <defs>
          <path
            id="seal-path"
            d="M60 60m-47 0a47 47 0 1 1 94 0a47 47 0 1 1-94 0"
          />
        </defs>
        <text>
          <textPath href="#seal-path" textLength="292" lengthAdjust="spacing">
            SOURCED AT ORIGIN ✦ CHECKED BEFORE IT SHIPS ✦
          </textPath>
        </text>
      </svg>
      <img
        src={asset("images/sjd-monogram.webp")}
        width="140"
        height="120"
        alt=""
      />
    </div>
  );
}

/** Sets the closing sentence of a headline in the italic accent. */
export function Headline({ text }: { text: string }) {
  const parts = text.split(/(?<=[.!?])\s+/);
  if (parts.length < 2) return <>{text}</>;
  const last = parts.pop();
  return (
    <>
      {parts.join(" ")}
      <br />
      <em>{last}</em>
    </>
  );
}

export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <section className="page-intro on-dark">
      <div className="container">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <a href={href("/")}>Home</a>
          <Star />
          <span>{eyebrow}</span>
        </nav>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1>
          <Headline text={title} />
        </h1>
        {children && <div className="intro-copy">{children}</div>}
      </div>
    </section>
  );
}

export function TrustStrip() {
  const items = [
    [ShieldCheck, "Every container", "Independently inspected"],
    [FileCheck2, "Documents & labels", "Licensed customs broker (CHA)"],
    [Landmark, "Direct LC payment", "You pay the supplier"],
    [CheckCheck, "Audited suppliers", "Checked at origin"],
  ] as const;
  return (
    <div className="trust-strip">
      <div className="container">
        <div className="trust-grid">
          {items.map(([Icon, title, text]) => (
            <div key={title}>
              <span className="icon-ring">
                <Icon size={22} strokeWidth={1.4} />
              </span>
              <span>
                <strong>{title}</strong>
                <small>{text}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Timeline({ compact = false }: { compact?: boolean }) {
  return (
    <ol className={"timeline" + (compact ? " compact" : "")}>
      {steps.map((s, i) => (
        <li key={s.title} className="reveal">
          <span className="step-number">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <h3>{compact ? s.short : s.title}</h3>
            {!compact && <p>{s.text}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function FAQ({ all = false }: { all?: boolean }) {
  return (
    <div className="faq-list">
      {(all ? faqs : faqs.slice(0, 5)).map(([q, a]) => (
        <details key={q}>
          <summary>
            {q}
            <span className="faq-icon" aria-hidden="true">
              <Plus className="plus" size={18} strokeWidth={1.6} />
              <Minus className="minus" size={18} strokeWidth={1.6} />
            </span>
          </summary>
          <p>{confirmed(a)}</p>
        </details>
      ))}
    </div>
  );
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="check-list">
      {items.map((t) => (
        <li key={t}>
          <span className="check" aria-hidden="true">
            <Check size={13} strokeWidth={2.2} />
          </span>
          <span>{withoutPending(t)}</span>
        </li>
      ))}
    </ul>
  );
}

export function FinalCTA({
  eyebrow = "YOUR NEXT CONTAINER STARTS HERE",
  title = (
    <>
      Tell us your requirement.
      <br />
      <em>We’ll take it from there.</em>
    </>
  ),
  text = "Product. Grade. Volume. Port. Arrival month.",
  label = "Request a quote",
  to = "/rfq/",
}: {
  eyebrow?: string;
  title?: ReactNode;
  text?: string;
  label?: string;
  to?: string;
}) {
  return (
    <section className="final-cta on-dark">
      <img
        className="final-cta-bg"
        src={asset(heritage.backdrop)}
        width="960"
        height="760"
        alt=""
        loading="lazy"
        decoding="async"
      />
      <div className="container">
        <Ornament />
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2>{title}</h2>
        <p>{text}</p>
        <div className="button-row">
          <Button to={to}>{label}</Button>
          <a
            className="button secondary"
            href={company.whatsapp}
            onClick={() => track("WhatsApp Click")}
          >
            <MessageCircle aria-hidden="true" size={17} strokeWidth={1.6} />
            <span>Talk on WhatsApp</span>
          </a>
        </div>
      </div>
      <p className="photo-credit">{heritage.credit}</p>
    </section>
  );
}

export function FeeBlock() {
  return (
    <div className="fee-block">
      <div className="reveal">
        <Eyebrow>NO HIDDEN MARGIN</Eyebrow>
        <h2>
          Clear about the goods.
          <br />
          <em>Clear about our fee.</em>
        </h2>
        <p>
          We’re paid by both sides, and we say so in writing. Each service fee
          is agreed before the order. There is no markup on the goods.
        </p>
        <a className="text-link" href={href("/our-role/")}>
          Understand our role
        </a>
      </div>
      <div className="fee-schedules">
        <div className="reveal">
          <span className="eyebrow">BUYER’S SERVICE FEE</span>
          <div className="fee-track">
            <p className="fee-stop">
              <strong>½</strong>
              <span>At order confirmation</span>
            </p>
            <i aria-hidden="true" />
            <p className="fee-stop">
              <strong>½</strong>
              <span>On delivery</span>
            </p>
          </div>
        </div>
        <div className="reveal">
          <span className="eyebrow">SUPPLIER’S SERVICE FEE</span>
          <div className="fee-track">
            <p className="fee-stop">
              <strong>½</strong>
              <span>When the buyer’s LC opens</span>
            </p>
            <i aria-hidden="true" />
            <p className="fee-stop">
              <strong>½</strong>
              <span>At loading</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MoneyFlow() {
  return (
    <div className="money-flow">
      <div className="money-row">
        <div>
          <span className="icon-ring">
            <Landmark size={22} strokeWidth={1.4} />
          </span>
          <strong>Buyer & buyer’s bank</strong>
          <span>Opens the letter of credit</span>
        </div>
        <div className="flow-connector">
          <span>LC payment for the goods</span>
          <i />
        </div>
        <div>
          <span className="icon-ring">
            <ShieldCheck size={22} strokeWidth={1.4} />
          </span>
          <strong>Origin supplier</strong>
          <span>Presents the required documents</span>
        </div>
      </div>
      <div className="service-flow">
        <span>Buyer</span>
        <i>Separate, agreed service fee</i>
        <strong>SJD</strong>
        <i>Separate, agreed service fee</i>
        <span>Supplier</span>
      </div>
      <p>
        SJD coordinates the deal. Goods payments go directly to the supplier,
        never through SJD.
      </p>
    </div>
  );
}
