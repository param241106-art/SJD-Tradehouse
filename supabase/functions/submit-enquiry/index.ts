import { makeHandler } from "../_shared/handler.ts";
Deno.serve(
  makeHandler({
    env: (name) => Deno.env.get(name),
    fetch: globalThis.fetch.bind(globalThis),
    log: console.error,
  }),
);
