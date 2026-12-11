import { defineConfig } from "vitest/config";
import { cloudflareTest } from "@cloudflare/vitest-plugin";

export default defineConfig({
  plugins: [
    cloudflareTest({ wrangler: { configPath: "./cloudflare.config.ts" } }),
  ],
  test: {
    include: ["**/test/**/*.test.ts"],
  },
});
