import {
  AboutPage,
  ApplyPage,
  BuyersPage,
  ContactPage,
  FAQPage,
  LegalPage,
  NotFoundPage,
  ProcessPage,
  ProductPage,
  ProductsPage,
  QuotePage,
  RolePage,
  SuppliersPage,
  ThankYouPage,
} from "./ContentPages";
export default function RoutePage({ path }: { path: string }) {
  switch (path) {
    case "/for-buyers/":
      return <BuyersPage />;
    case "/for-suppliers/":
      return <SuppliersPage />;
    case "/how-it-works/":
      return <ProcessPage />;
    case "/products/":
      return <ProductsPage />;
    case "/products/egyptian-medjool-dates/":
      return <ProductPage />;
    case "/about/":
      return <AboutPage />;
    case "/rfq/":
      return <QuotePage />;
    case "/suppliers/apply/":
      return <ApplyPage />;
    case "/contact/":
      return <ContactPage />;
    case "/faq/":
      return <FAQPage />;
    case "/privacy/":
      return <LegalPage kind="privacy" />;
    case "/terms/":
      return <LegalPage kind="terms" />;
    case "/our-role/":
      return <RolePage />;
    case "/thank-you/":
      return <ThankYouPage />;
    default:
      return <NotFoundPage />;
  }
}
