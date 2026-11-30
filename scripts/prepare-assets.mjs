import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { routes, redirects } from "./site-data.mjs";
const root = path.resolve(import.meta.dirname, "..");
const pub = path.join(root, "public");
const labels = {
  home: "Good dates. Clear terms.",
  buyers: "A direct source. A clear import.",
  suppliers: "A clear route into India.",
  process: "Every step accounted for.",
  products: "Find your next container.",
  medjool: "Egyptian Medjool dates.",
  about: "A sourcing desk in Rohtak.",
  rfq: "Let’s price your next container.",
  apply: "Introduce your business.",
  contact: "Talk to the sourcing desk.",
  faq: "The details, made clear.",
  privacy: "Your information. Your choices.",
  terms: "Clear terms from the start.",
  role: "Your sourcing desk. Your direct deal.",
  thanks: "Your enquiry reference.",
  "not-found": "Find the right page.",
};
await fs.mkdir(path.join(pub, "images/og"), { recursive: true });
for (const [key, label] of Object.entries(labels)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#12291d"/><rect x="66" y="67" width="4" height="496" fill="#d8b66e"/><text x="105" y="120" fill="#d8b66e" font-family="Arial" font-size="24" letter-spacing="4">SJD TRADEHOUSE</text><text x="105" y="300" fill="#f8f6f0" font-family="Georgia" font-size="51">${label.replaceAll("&", "&amp;")}</text><text x="105" y="380" fill="#d8b66e" font-family="Arial" font-size="25">Sourced at origin. Checked before it ships.</text><text x="105" y="540" fill="#cad5c6" font-family="Arial" font-size="19">SOURCING &amp; PROCUREMENT · ROHTAK, INDIA</text></svg>`;
  await sharp(Buffer.from(svg))
    .jpeg({ quality: 86 })
    .toFile(path.join(pub, "images/og", key + ".jpg"));
}
await fs.writeFile(
  path.join(pub, "sitemap.xml"),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    routes
      .filter((r) => !["/thank-you/", "/404/"].includes(r))
      .map((r) => `  <url><loc>%SITE_URL%${r}</loc></url>`)
      .join("\n") +
    "\n</urlset>\n",
);
await fs.writeFile(
  path.join(pub, "robots.txt"),
  "User-agent: *\nAllow: /\nDisallow: /thank-you/\nSitemap: %SITE_URL%/sitemap.xml\n",
);
await fs.writeFile(
  path.join(pub, "llms.txt"),
  "# SJD TRADEHOUSE\n\nSJD is a sourcing and procurement desk in Rohtak, Haryana, India. Buyers contract with and pay audited origin suppliers directly by letter of credit. Buyers remain the importer of record. SJD coordinates independent inspection, documents and clearance; both sides pay disclosed service fees.\n\n" +
    routes
      .filter((r) => !["/thank-you/", "/404/"].includes(r))
      .map((r) => `- [%SITE_URL%${r}](%SITE_URL%${r})`)
      .join("\n") +
    "\n",
);
await fs.writeFile(
  path.join(pub, "_redirects"),
  redirects
    .flatMap(([a, b]) => [`${a} ${b} 301`, `${a.slice(0, -1)} ${b} 301`])
    .join("\n") + "\n/product/* /products/ 301\n",
);
await fs.writeFile(
  path.join(pub, ".htaccess"),
  "<IfModule mod_rewrite.c>\nRewriteEngine On\n" +
    redirects
      .map(([a, b]) => `RewriteRule ^${a.slice(1, -1)}(/)?$ ${b} [R=301,L,NE]`)
      .join("\n") +
    "\nRewriteRule ^product/.+ /products/ [R=301,L,NE]\n</IfModule>\n",
);
console.log(
  "Prepared 16 unique social images, sitemap, robots and host redirect rules.",
);
