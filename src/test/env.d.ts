import { Env } from "hono/types";

declare module "cloudflare:test" {
  // ProvidedEnv controls the type of `import("cloudflare:test").env`
  // oxlint-disable-next-line typescript/no-empty-object-type
  interface ProvidedEnv extends Env {}
}
