// Optional Cloudflare Worker in front of GitHub Pages to serve actual HTTP redirects.
import { redirectTarget } from "./site-data.mjs";
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const target = redirectTarget(url.pathname);
    if (target)
      return Response.redirect(
        url.origin + target + url.search + url.hash,
        301,
      );
    return fetch(request);
  },
};
