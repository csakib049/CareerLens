import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // Tests must run without a local .env file or a live database.
    setupFiles: ["./src/test/setupEnv.ts"],
  },
});
