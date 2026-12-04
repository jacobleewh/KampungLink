import { defineConfig } from "tsup";

// Bundles the API and all its dependencies into one file (dist/server.js),
// so the Function Compute package needs no node_modules.
export default defineConfig({
  entry: ["src/server.ts"],
  format: ["esm"],
  target: "node20",
  platform: "node",
  clean: true,
  splitting: false,
  noExternal: [/.*/],
  banner: {
    // Lets bundled CommonJS deps call require() inside an ESM bundle.
    js: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);",
  },
});
