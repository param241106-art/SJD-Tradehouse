export const routes = [
  "/",
  "/for-buyers/",
  "/for-suppliers/",
  "/how-it-works/",
  "/products/",
  "/products/egyptian-medjool-dates/",
  "/about/",
  "/rfq/",
  "/suppliers/apply/",
  "/contact/",
  "/faq/",
  "/privacy/",
  "/terms/",
  "/our-role/",
  "/thank-you/",
  "/404/",
];
export const redirects = [
  ["/house/", "/how-it-works/"],
  ["/trade/", "/how-it-works/"],
  ["/product/medjool-dates/", "/products/egyptian-medjool-dates/"],
  ["/register/", "/products/"],
  ["/guide/how-to-choose-an-essential-oil-export-partner/", "/how-it-works/"],
  ["/docs/rfq-api/", "/rfq/"],
];
export function redirectTarget(path) {
  const normalized = path.replace(/\/+$/, "") + "/";
  return (
    redirects.find(([from]) => from === normalized)?.[1] ||
    (normalized.startsWith("/product/") ? "/products/" : null)
  );
}
