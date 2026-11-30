import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  ClipboardList,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import { company, navigation } from "@/data/content";
import { asset, href, track } from "@/lib/site";
import { Star } from "@/components/UI";

function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <a
      className={"brand" + (footer ? " footer-brand" : "")}
      href={href("/")}
      aria-label="SJD Tradehouse home"
    >
      <img
        src={asset("images/sjd-monogram.webp")}
        width="140"
        height="120"
        alt="SJD gold monogram"
      />
      <span className="brand-word" aria-hidden="true">
        <span className="brand-name">SJD</span>
        <span className="brand-sub">TRADEHOUSE</span>
      </span>
    </a>
  );
}

export function Layout({
  children,
  path,
}: {
  children: ReactNode;
  path: string;
}) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("menu-open", open);
    if (!open) return;
    // Open the panel directly beneath the header, wherever it sits.
    root.style.setProperty(
      "--menu-top",
      `${Math.max(0, header.current?.getBoundingClientRect().bottom ?? 0)}px`,
    );
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("keydown", close);
      root.classList.remove("menu-open");
    };
  }, [open]);
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="desk-line">
        <div className="container">
          <span>
            <Star />
            Sourcing &amp; procurement · Rohtak, India
          </span>
          <span className="desk-line-contact">
            <a
              href={"tel:" + company.phone}
              onClick={() => track("Phone Click")}
            >
              {company.phoneDisplay}
            </a>
            <a href={"mailto:" + company.email}>{company.email}</a>
          </span>
        </div>
      </div>
      <header className="site-header" ref={header}>
        <div className="container header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map(([label, to]) => (
              <a
                href={href(to)}
                key={to}
                aria-current={path === to ? "page" : undefined}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <a
              className="icon-link header-whatsapp"
              aria-label="Contact SJD on WhatsApp"
              href={company.whatsapp}
              onClick={() => track("WhatsApp Click")}
            >
              <MessageCircle size={19} strokeWidth={1.6} />
            </a>
            <a className="button small header-quote" href={href("/rfq/")}>
              Request a quote
            </a>
            <button
              ref={toggle}
              type="button"
              className="menu-toggle icon-link"
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen(!open)}
            >
              {open ? <X strokeWidth={1.6} /> : <Menu strokeWidth={1.6} />}
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div id="mobile-navigation" className="mobile-menu">
          <nav aria-label="Mobile navigation">
            {navigation.map(([label, to], i) => (
              <a
                href={href(to)}
                key={to}
                style={{ animationDelay: `${60 + i * 45}ms` }}
                aria-current={path === to ? "page" : undefined}
              >
                <span>{label}</span>
                <ArrowUpRight aria-hidden="true" size={20} strokeWidth={1.4} />
              </a>
            ))}
          </nav>
          <div className="mobile-menu-foot">
            <a className="button" href={href("/rfq/")}>
              Request a quote
            </a>
            <a
              className="mobile-menu-contact"
              href={company.whatsapp}
              onClick={() => track("WhatsApp Click")}
            >
              <MessageCircle aria-hidden="true" size={17} strokeWidth={1.6} />
              WhatsApp {company.whatsappDisplay}
            </a>
            <a
              className="mobile-menu-contact"
              href={"mailto:" + company.email}
            >
              <Mail aria-hidden="true" size={17} strokeWidth={1.6} />
              {company.email}
            </a>
          </div>
        </div>
      )}
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer on-dark">
        <div className="container footer-top">
          <div className="footer-intro">
            <Brand footer />
            <p className="footer-tag">{company.tagline}</p>
            <p>
              A sourcing and procurement desk.
              <br />
              One point of contact, origin to clearance.
            </p>
          </div>
          <div className="footer-cols">
            <div>
              <h2>Explore</h2>
              {navigation.map(([label, to]) => (
                <a href={href(to)} key={to}>
                  {label}
                </a>
              ))}
            </div>
            <div>
              <h2>Start a conversation</h2>
              <a href={href("/rfq/")}>Request a quote</a>
              <a href={href("/suppliers/apply/")}>Become a supplier</a>
              <a href={href("/faq/")}>FAQ</a>
              <a href={href("/our-role/")}>Our role</a>
            </div>
            <div>
              <h2>The desk</h2>
              <a className="footer-contact" href={"mailto:" + company.email}>
                <Mail aria-hidden="true" size={15} strokeWidth={1.6} />
                {company.email}
              </a>
              <a
                className="footer-contact"
                href={"tel:" + company.phone}
                onClick={() => track("Phone Click")}
              >
                <Phone aria-hidden="true" size={15} strokeWidth={1.6} />
                {company.phoneDisplay}
              </a>
              <a
                className="footer-contact"
                href={company.whatsapp}
                onClick={() => track("WhatsApp Click")}
              >
                <MessageCircle aria-hidden="true" size={15} strokeWidth={1.6} />
                WhatsApp {company.whatsappDisplay}
              </a>
              <p className="footer-contact">
                <MapPin aria-hidden="true" size={15} strokeWidth={1.6} />
                {company.location}
              </p>
            </div>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} SJD TRADEHOUSE</span>
          <div>
            <a href={href("/privacy/")}>Privacy</a>
            <a href={href("/terms/")}>Terms</a>
            <a href={href("/our-role/")}>Our role</a>
          </div>
          <span>We’re paid by both sides, and we say so in writing.</span>
        </div>
      </footer>
      <a
        className="floating-whatsapp"
        href={company.whatsapp}
        onClick={() => track("WhatsApp Click")}
        aria-label="Ask SJD for a quote on WhatsApp"
      >
        <MessageCircle size={18} strokeWidth={1.7} />
        <span>Let’s talk</span>
      </a>
      <nav className="mobile-cta" aria-label="Quick contact">
        <a href={href("/rfq/")}>
          <ClipboardList size={17} strokeWidth={1.7} />
          Quote
        </a>
        <a href={company.whatsapp} onClick={() => track("WhatsApp Click")}>
          <MessageCircle size={17} strokeWidth={1.7} />
          WhatsApp
        </a>
        <a href={"tel:" + company.phone} onClick={() => track("Phone Click")}>
          <Phone size={17} strokeWidth={1.7} />
          Call
        </a>
      </nav>
    </>
  );
}
