import {
  Check,
  CheckCheck,
  FileCheck2,
  Landmark,
  ShieldCheck,
  Plus,
  Minus,
} from "lucide-react";
import { type ReactNode } from "react";
import { faqs, steps } from "@/data/content";
import { href } from "@/lib/site";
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
    {children}
  </a>
);
export const Eyebrow = ({ children }: { children: ReactNode }) => (
  <p className="eyebrow">{children}</p>
);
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
    <section className="page-intro">
      <div className="container">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <a href={href("/")}>Home</a>
          <span>/</span>
          <span>{eyebrow}</span>
        </nav>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1>{title}</h1>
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
      <div className="container trust-grid">
        {items.map(([Icon, title, text]) => (
          <div key={title}>
            <Icon size={27} strokeWidth={1.4} />
            <span>
              <strong>{title}</strong>
              <small>{text}</small>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
export function Timeline({ compact = false }: { compact?: boolean }) {
  return (
    <ol className={"timeline" + (compact ? " compact" : "")}>
      {steps.map((s, i) => (
        <li key={s.title}>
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
            <Plus className="plus" size={19} />
            <Minus className="minus" size={19} />
          </summary>
          <p>{a}</p>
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
          <Check size={18} />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}
export function FinalCTA() {
  return (
    <section className="final-cta">
      <div className="container">
        <div>
          <Eyebrow>YOUR NEXT CONTAINER STARTS HERE</Eyebrow>
          <h2>
            Tell us your requirement.
            <br />
            We’ll take it from there.
          </h2>
          <p>Product. Grade. Volume. Port. Arrival month.</p>
        </div>
        <Button>Request a quote</Button>
      </div>
    </section>
  );
}
export function FeeBlock() {
  return (
    <div className="fee-block">
      <div>
        <Eyebrow>NO HIDDEN MARGIN</Eyebrow>
        <h2>
          Clear about the goods.
          <br />
          Clear about our fee.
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
        <div>
          <span className="eyebrow">BUYER’S SERVICE FEE</span>
          <p>
            <strong>½</strong>
            <span>
              At order
              <br />
              confirmation
            </span>
            <strong>½</strong>
            <span>
              On
              <br />
              delivery
            </span>
          </p>
        </div>
        <div>
          <span className="eyebrow">SUPPLIER’S SERVICE FEE</span>
          <p>
            <strong>½</strong>
            <span>
              When the buyer’s
              <br />
              LC opens
            </span>
            <strong>½</strong>
            <span>
              At
              <br />
              loading
            </span>
          </p>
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
          <Landmark />
          <strong>Buyer & buyer’s bank</strong>
          <span>Opens the letter of credit</span>
        </div>
        <div className="flow-connector">
          <span>LC payment for the goods</span>
          <i />
        </div>
        <div>
          <ShieldCheck />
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
