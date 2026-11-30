import { createServer } from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer";
import { routes, redirects } from "./site-data.mjs";
const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const BASE = process.env.BASE_PATH || "/";
const site = (process.env.SITE_URL || "https://sjdtradehouse.com").replace(
  /\/$/,
  "",
);
const shell = await fs.readFile(path.join(dist, "index.html"), "utf8");
const mime = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
};
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  if (BASE !== "/" && p.startsWith(BASE)) p = "/" + p.slice(BASE.length);
  const file = path.resolve(dist, "." + p);
  if (file.startsWith(dist + path.sep)) {
    try {
      const s = await fs.stat(file);
      if (s.isFile()) {
        res.setHeader("Content-Type", mime[path.extname(file)] || "text/plain");
        res.end(await fs.readFile(file));
        return;
      }
    } catch {}
  }
  res.setHeader("Content-Type", "text/html");
  res.end(shell);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
let browser;
try {
  browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on("request", (req) =>
    req.url().startsWith("http://127.0.0.1:") || req.url().startsWith("data:")
      ? req.continue()
      : req.abort(),
  );
  for (const route of routes) {
    await page.goto(
      `http://127.0.0.1:${server.address().port}${BASE.replace(/\/$/, "")}${route}`,
      { waitUntil: "networkidle0" },
    );
    await page.waitForSelector("h1");
    await page.waitForFunction(
      () =>
        document.querySelector("#structured-data") &&
        document.querySelector("main") &&
        !document.querySelector("main").textContent.includes("Loading…"),
    );
    await page.evaluate(() => {
      for (const form of document.querySelectorAll("form")) {
        for (const button of form.querySelectorAll('button[type="submit"]'))
          button.disabled = true;
        const notice = document.createElement("noscript");
        notice.textContent =
          "Online forms require JavaScript. Email contact@sjdtradehouse.com to send your enquiry.";
        form.prepend(notice);
      }
    });
    let html = await page.content();
    const out = route === "/" ? dist : path.join(dist, route);
    await fs.mkdir(out, { recursive: true });
    await fs.writeFile(path.join(out, "index.html"), html);
    console.log("Prerendered " + route);
  }
  const esc = (s) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  for (const [from, to] of redirects) {
    const out = path.join(dist, from);
    await fs.mkdir(out, { recursive: true });
    await fs.writeFile(
      path.join(out, "index.html"),
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Page moved | SJD Tradehouse</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="${site}${to}"><meta http-equiv="refresh" content="0;url=${esc(BASE.replace(/\/$/, "") + to)}"></head><body><p>This page has moved. <a href="${esc(BASE.replace(/\/$/, "") + to)}">Continue to SJD Tradehouse</a>.</p></body></html>`,
    );
  }
  const notFound = await fs.readFile(path.join(dist, "404/index.html"), "utf8");
  const redirectScript = `<script>var p=location.pathname;if(p.indexOf('/product/')===0){location.replace('${BASE}products/'+location.search+location.hash);}</script>`;
  await fs.writeFile(
    path.join(dist, "404.html"),
    notFound.replace("</head>", redirectScript + "</head>"),
  );
} finally {
  if (browser) await browser.close();
  await new Promise((r) => server.close(r));
}
