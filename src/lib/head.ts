import { useEffect } from "react";
import { company, faqs, pages } from "@/data/content";
import { SITE_URL } from "./site";
import { confirmed } from "./facts";

export function useHead(path: string) {
  const page = pages[path] || pages["/404/"];
  useEffect(() => {
    document.title = page.title;
    const set = (key: string, value: string, property = false) => {
      const attr = property ? "property" : "name";
      let tag = document.querySelector(
        `meta[${attr}="${key}"]`,
      ) as HTMLMetaElement;
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.content = value;
    };
    set("description", page.description);
    set(
      "robots",
      ["/thank-you/", "/404/"].includes(path) || !pages[path]
        ? "noindex, follow"
        : "index, follow",
    );
    const canonical = SITE_URL + (pages[path] ? path : "/404/");
    let link = document.querySelector(
      'link[rel="canonical"]',
    ) as HTMLLinkElement;
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = canonical;
    for (const [k, v] of Object.entries({
      title: page.title,
      description: page.description,
      url: canonical,
      type: path.includes("egyptian-medjool") ? "product" : "website",
      image: `${SITE_URL}/images/og/${page.image}.jpg`,
      "image:alt": `${page.label} — SJD Tradehouse sourcing desk`,
      site_name: company.name,
    }))
      set(`og:${k}`, v, true);
    set("twitter:card", "summary_large_image");
    set("twitter:title", page.title);
    set("twitter:description", page.description);
    set("twitter:image", `${SITE_URL}/images/og/${page.image}.jpg`);
    const graph: Record<string, unknown>[] = [
      {
        "@type": "Organization",
        "@id": SITE_URL + "/#organization",
        name: company.name,
        url: SITE_URL,
        logo: SITE_URL + "/images/logo-192.png",
        email: company.email,
        description:
          "Sourcing and procurement desk connecting Indian food buyers with audited origin suppliers.",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Rohtak",
          addressRegion: "Haryana",
          addressCountry: "IN",
        },
      },
    ];
    if (path !== "/")
      graph.push({
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL + "/",
          },
          ...(path.includes("egyptian-medjool")
            ? [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Products",
                  item: SITE_URL + "/products/",
                },
              ]
            : []),
          {
            "@type": "ListItem",
            position: path.includes("egyptian-medjool") ? 3 : 2,
            name: page.label,
            item: canonical,
          },
        ],
      });
    if (["/", "/faq/", "/for-buyers/"].includes(path))
      graph.push({
        "@type": "FAQPage",
        mainEntity: (path === "/faq/" ? faqs : faqs.slice(0, 5)).map(
          ([q, a]) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: confirmed(a) },
          }),
        ),
      });
    if (path.includes("egyptian-medjool"))
      graph.push({
        "@type": "Product",
        name: "Egyptian Medjool dates",
        description: page.description,
        image: SITE_URL + "/images/Medjool_Dates.webp",
        category: "Food > Dried fruit > Dates",
        countryOfOrigin: { "@type": "Country", name: "Egypt" },
      });
    let ld = document.querySelector("#structured-data");
    if (!ld) {
      ld = document.createElement("script");
      ld.id = "structured-data";
      ld.setAttribute("type", "application/ld+json");
      document.head.appendChild(ld);
    }
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": graph,
    });
  }, [path, page]);
}
