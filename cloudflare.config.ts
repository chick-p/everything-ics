import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "everything-ics",
    compatibilityDate: "2026-12-08",
    entrypoint: "src/index.ts",
  },
});
