import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Dev/preview harness for the demo (example/). The library build is tsup
// (see tsup.config.ts) — this is only for eyeballing <OnrampEngine>.
export default defineConfig({
  root: "example",
  plugins: [react()],
  server: { port: 5199 },
});
