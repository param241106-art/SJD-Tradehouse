import fs from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer";
import lighthouse from "lighthouse";
import { routes } from "./site-data.mjs";
const out = path.resolve(import.meta.dirname, "../.qa/redesign");
await fs.mkdir(out, { recursive: true });
let browser;
const results = [];
try {
  for (const route of routes.filter(
    (r) => !["/404/", "/thank-you/"].includes(r),
  )) {
    let result;
    for (let attempt = 0; attempt < 2; attempt++) {
      browser = await puppeteer.launch({
        headless: true,
        args: ["--remote-debugging-port=0"],
      });
      const port = Number(new URL(browser.wsEndpoint()).port);
      result = await lighthouse(
        "http://127.0.0.1:4173" + route,
        {
          port,
          output: ["json", "html"],
          logLevel: "error",
          onlyCategories: ["performance", "accessibility", "seo"],
          formFactor: "mobile",
        },
        {
          extends: "lighthouse:default",
          settings: {
            screenEmulation: {
              mobile: true,
              width: 360,
              height: 800,
              deviceScaleFactor: 1,
              disabled: false,
            },
            blockedUrlPatterns: [
              "*maps.google.com*",
              "*challenges.cloudflare.com*",
            ],
          },
        },
      );
      await browser.close();
      browser = undefined;
      if (!result.lhr.runtimeError) break;
    }
    const label =
      route === "/" ? "home" : route.split("/").filter(Boolean).at(-1);
    await fs.writeFile(
      path.join(out, `lighthouse-${label}.json`),
      result.report[0],
    );
    await fs.writeFile(
      path.join(out, `lighthouse-${label}.html`),
      result.report[1],
    );
    results.push({
      route,
      scores: Object.fromEntries(
        Object.entries(result.lhr.categories).map(([k, v]) => [
          k,
          v.score === null ? null : Math.round(v.score * 100),
        ]),
      ),
      runtimeError: result.lhr.runtimeError || null,
      cls: result.lhr.audits["cumulative-layout-shift"]?.numericValue,
      issues: Object.values(result.lhr.audits)
        .filter(
          (a) =>
            a.score !== null &&
            a.score < 0.9 &&
            [
              "color-contrast",
              "font-size",
              "lcp-lazy-loaded",
              "unused-javascript",
              "largest-contentful-paint",
              "cumulative-layout-shift",
              "render-blocking-resources",
              "unsized-images",
              "target-size",
            ].includes(a.id),
        )
        .map((a) => ({
          id: a.id,
          title: a.title,
          value: a.displayValue,
          details: a.details,
        })),
    });
    console.log(
      JSON.stringify({
        route,
        scores: results.at(-1).scores,
        cls: results.at(-1).cls,
        runtimeError: results.at(-1).runtimeError,
      }),
    );
  }
  await fs.writeFile(
    path.join(out, "lighthouse-summary.json"),
    JSON.stringify(results, null, 2),
  );
} finally {
  if (browser) await browser.close();
}
