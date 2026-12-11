import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "everything-ics",
    compatibilityDate: "2023-04-09",
    entrypoint: "src/index.ts",
  },
});
