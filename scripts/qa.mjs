import puppeteer from "puppeteer";
import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { routes, redirects } from "./site-data.mjs";
const require = createRequire(import.meta.url);
const base = process.env.QA_URL || "http://127.0.0.1:4173";
const out = path.resolve(import.meta.dirname, "../.qa/redesign");
await fs.mkdir(out, { recursive: true });
const browser = await puppeteer.launch({ headless: true });
const results = [];
const internal = new Set();
const copy = [];
try {
  const page = await browser.newPage();
  // Check the settled design: entrance and scroll-linked animations fade
  // content in, and a half-faded element would skew the contrast checks.
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  await page.setRequestInterception(true);
  page.on("request", (req) =>
    req.url().startsWith(base) || req.url().startsWith("data:")
      ? req.continue()
      : req.abort(),
  );
  const jsErrors = [];
  page.on("pageerror", (error) => jsErrors.push(error.message));
  for (const width of [360, 768, 1280]) {
    await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
    for (const route of routes) {
      await page.goto(base + route, { waitUntil: "networkidle0" });
      await page.waitForSelector("h1");
      // Scroll through the page so lazy images load, then return to the top.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo({ top: y, behavior: "instant" });
          await new Promise((r) => setTimeout(r, 40));
        }
        window.scrollTo({ top: 0, behavior: "instant" });
      });
      await page
        .waitForFunction(() => [...document.images].every((i) => i.complete), {
          timeout: 10000,
        })
        .catch(() => {});
      const data = await page.evaluate(() => ({
        h1: document.querySelectorAll("h1").length,
        title: document.title,
        description: document.querySelector('meta[name="description"]')
          ?.content,
        canonical: document.querySelector('link[rel="canonical"]')?.href,
        overflow: document.documentElement.scrollWidth > innerWidth,
        overflowElements: [...document.querySelectorAll("body *")]
          .filter(
            (e) =>
              e.getBoundingClientRect().right > innerWidth + 1 &&
              getComputedStyle(e).position !== "absolute",
          )
          .slice(0, 5)
          .map((e) => e.tagName + "." + e.className),
        links: [...document.querySelectorAll("a[href]")].map((a) =>
          a.getAttribute("href"),
        ),
        // A missing alt attribute or an image that failed to load is a defect.
        // Decorative images correctly use an empty alt="".
        badImages: [...document.images]
          .filter(
            (i) =>
              !i.hasAttribute("alt") || !i.complete || i.naturalWidth === 0,
          )
          .map((i) => i.src),
        text:
          document.querySelector("main")?.innerText +
          "\n" +
          [...document.querySelectorAll("main details:not([open])")]
            .map((d) => d.textContent)
            .join("\n"),
        alts: [...document.images].map((i) => ({
          src: i.getAttribute("src"),
          alt: i.alt,
        })),
        schema: JSON.parse(
          document.querySelector("#structured-data")?.textContent || "{}",
        ),
      }));
      for (const link of data.links)
        if (link.startsWith("/")) internal.add(link.split(/[?#]/)[0]);
      if (width === 1280)
        copy.push({
          route,
          title: data.title,
          description: data.description,
          text: data.text,
          alts: data.alts,
        });
      let violations = [];
      if (width === 360 || width === 1280) {
        await page.addScriptTag({
          path: require.resolve("axe-core/axe.min.js"),
        });
        violations = await page.evaluate(async () => {
          const r = await axe.run(document, {
            runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
          });
          return r.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            description: v.description,
            nodes: v.nodes
              .slice(0, 4)
              .map((n) => ({ html: n.html, summary: n.failureSummary })),
          }));
        });
      }
      results.push({
        route,
        width,
        h1: data.h1,
        titleLength: data.title.length,
        descriptionLength: data.description?.length,
        overflow: data.overflow,
        overflowElements: data.overflowElements,
        badImages: data.badImages,
        violations,
      });
      if (
        [
          "/",
          "/for-buyers/",
          "/products/egyptian-medjool-dates/",
          "/rfq/",
        ].includes(route)
      )
        await page.screenshot({
          path: path.join(
            out,
            route === "/"
              ? `home-${width}.png`
              : `${route.split("/").filter(Boolean).at(-1)}-${width}.png`,
          ),
          fullPage: true,
        });
    }
  }
  const linkResults = [];
  for (const link of internal) {
    const r = await fetch(base + link, { redirect: "follow" });
    linkResults.push({ url: link, status: r.status });
  }
  const redirectResults = [];
  for (const [from, to] of [
    ...redirects,
    ["/product/legacy-item/", "/products/"],
  ]) {
    const r = await fetch(base + from, { redirect: "manual" });
    redirectResults.push({
      from,
      to,
      status: r.status,
      location: r.headers.get("location"),
    });
  }
  await page.setViewport({ width: 360, height: 800 });
  await page.goto(base + "/rfq/", { waitUntil: "networkidle0" });
  await page.click('button[type="submit"]');
  const inlineValidation = await page.$eval(
    "#rfq-grade",
    (el) => el.getAttribute("aria-invalid") === "true",
  );
  await page.click('[aria-label="Open menu"]');
  const menuOpen = await page.$eval("#mobile-navigation", (el) => !!el);
  await page.keyboard.press("Escape");
  const menuEscaped = (await page.$("#mobile-navigation")) === null;
  await page.goto(base + "/products/", { waitUntil: "networkidle0" });
  await page.evaluate(() =>
    [...document.querySelectorAll(".filter-tabs button")]
      .find((b) => b.textContent === "On request")
      .click(),
  );
  const filtered =
    (await page.$(".product-card")) === null &&
    (await page.$(".request-card")) !== null;
  await page.goto(base + "/faq/", { waitUntil: "networkidle0" });
  await page.click(".faq-list summary");
  const faqOpens = await page.$eval(".faq-list details", (el) => el.open);
  const report = {
    results,
    linkResults,
    redirectResults,
    interactions: {
      inlineValidation,
      menuOpen,
      menuEscaped,
      filtered,
      faqOpens,
    },
    jsErrors,
  };
  await fs.writeFile(
    path.join(out, "qa.json"),
    JSON.stringify(report, null, 2),
  );
  await fs.writeFile(
    path.join(out, "page-copy.json"),
    JSON.stringify(copy, null, 2),
  );
  const issues = results.filter(
    (r) =>
      r.h1 !== 1 ||
      r.titleLength > 60 ||
      r.descriptionLength > 155 ||
      r.overflow ||
      r.badImages.length ||
      r.violations.length,
  );
  console.log(
    JSON.stringify(
      {
        pageViewportChecks: results.length,
        issues,
        brokenLinks: linkResults.filter((l) => l.status !== 200),
        redirectResults,
        interactions: report.interactions,
        jsErrors,
      },
      null,
      2,
    ),
  );
  if (
    issues.length ||
    linkResults.some((l) => l.status !== 200) ||
    jsErrors.length
  )
    process.exitCode = 1;
} finally {
  await browser.close();
}
