import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Menu,
  X,
  MessageCircle,
  Phone,
  ClipboardList,
  MapPin,
} from "lucide-react";
import { company, navigation } from "@/data/content";
import { asset, href, track } from "@/lib/site";

export function Layout({
  children,
  path,
}: {
  children: ReactNode;
  path: string;
}) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="desk-line">
        <div className="container">
          <span>SOURCING & PROCUREMENT · INDIA</span>
          <a href={"mailto:" + company.email}>{company.email}</a>
        </div>
      </div>
      <header className="site-header">
        <div className="container header-inner">
          <a
            className="brand"
            href={href("/")}
            aria-label="SJD Tradehouse home"
          >
            <img
              src={asset("images/logo-96.webp")}
              width="48"
              height="48"
              alt="SJD gold monogram"
            />
            <span>
              SJD <b>TRADEHOUSE</b>
              <small>SOURCED WITH CLARITY</small>
            </span>
          </a>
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
              <MessageCircle size={21} />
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
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {open && (
          <div id="mobile-navigation" ref={panel} className="mobile-menu">
            <nav aria-label="Mobile navigation">
              {navigation.map(([label, to]) => (
                <a
                  href={href(to)}
                  key={to}
                  aria-current={path === to ? "page" : undefined}
                >
                  {label}
                </a>
              ))}
              <a className="button" href={href("/rfq/")}>
                Request a quote
              </a>
            </nav>
          </div>
        )}
      </header>
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <footer>
        <div className="container footer-grid">
          <div>
            <a className="brand footer-brand" href={href("/")}>
              <img
                src={asset("images/logo-96.webp")}
                width="48"
                height="48"
                alt="SJD gold monogram"
              />
              <span>
                SJD <b>TRADEHOUSE</b>
              </span>
            </a>
            <p className="footer-tag">{company.tagline}</p>
            <p>
              A sourcing and procurement desk.
              <br />
              One point of contact, origin to clearance.
            </p>
            <p className="icon-text">
              <MapPin size={16} />
              {company.location}
            </p>
          </div>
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
            <a href={"mailto:" + company.email}>{company.email}</a>
            <a
              href={"tel:" + company.phone}
              onClick={() => track("Phone Click")}
            >
              {company.phoneDisplay}
            </a>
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
        <MessageCircle size={25} />
        <span>Let’s talk</span>
      </a>
      <nav className="mobile-cta" aria-label="Quick contact">
        <a href={href("/rfq/")}>
          <ClipboardList size={18} />
          Quote
        </a>
        <a href={company.whatsapp} onClick={() => track("WhatsApp Click")}>
          <MessageCircle size={18} />
          WhatsApp
        </a>
        <a href={"tel:" + company.phone} onClick={() => track("Phone Click")}>
          <Phone size={18} />
          Call
        </a>
      </nav>
    </>
  );
}
