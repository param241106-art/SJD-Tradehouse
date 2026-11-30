import { createServer } from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { redirectTarget } from "./site-data.mjs";
const root = path.resolve(import.meta.dirname, "../dist");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".xml": "application/xml",
  ".txt": "text/plain",
};
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const target = redirectTarget(url.pathname);
  if (target) {
    res.writeHead(301, { Location: target + url.search });
    res.end();
    return;
  }
  try {
    let file = path.resolve(root, "." + decodeURIComponent(url.pathname));
    if (!file.startsWith(root + path.sep) && file !== root)
      throw new Error("path");
    let s = await fs.stat(file);
    if (s.isDirectory()) {
      file = path.join(file, "index.html");
      s = await fs.stat(file);
    }
    res.setHeader(
      "Content-Type",
      mime[path.extname(file)] || "application/octet-stream",
    );
    res.end(await fs.readFile(file));
  } catch {
    res.writeHead(404, { "Content-Type": "text/html" });
    res.end(await fs.readFile(path.join(root, "404.html")));
  }
});
server.listen(Number(process.env.PORT || 4173), "127.0.0.1", () =>
  console.log("Local: http://127.0.0.1:" + server.address().port),
);
