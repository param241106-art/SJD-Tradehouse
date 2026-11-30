export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || "https://sjdtradehouse.com"
).replace(/\/$/, "");
export const asset = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
export const href = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
export function currentPath() {
  const base = import.meta.env.BASE_URL;
  let path = window.location.pathname;
  if (base !== "/" && path.startsWith(base))
    path = "/" + path.slice(base.length);
  return path === "/" ? "/" : path.replace(/\/+$/, "") + "/";
}
export function track(event: string) {
  window.plausible?.(event, { props: { page: currentPath() } });
}
export function startAnalytics() {
  const scriptUrl = import.meta.env.VITE_PLAUSIBLE_SCRIPT_URL;
  if (!scriptUrl || !/^https:\/\//.test(scriptUrl)) return;
  window.plausible =
    window.plausible ||
    Object.assign(
      function (...args: unknown[]) {
        window.plausible!.q!.push(args);
      },
      { q: [] as unknown[][] },
    );
  window.plausible.init =
    window.plausible.init ||
    ((options) => {
      window.plausible!.o = options || {};
    });
  window.plausible.init({ formSubmissions: false, outboundLinks: false });
  const script = document.createElement("script");
  script.async = true;
  script.src = scriptUrl;
  script.dataset.domain = new URL(SITE_URL).hostname;
  document.head.appendChild(script);
}
