import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";
import { contentSecurityPolicy } from "./csp";

const DEFAULT_API_URL = "http://localhost:3000";

// Only in the build: the development server injects inline styles and a websocket.
function cspMeta(apiUrl: string): Plugin {
  return {
    name: "wallety-csp-meta",
    apply: "build",
    transformIndexHtml: () => [
      {
        tag: "meta",
        attrs: { "http-equiv": "Content-Security-Policy", content: contentSecurityPolicy(apiUrl) },
        injectTo: "head-prepend",
      },
    ],
  };
}

export default defineConfig(({ mode }) => {
  const apiUrl = loadEnv(mode, process.cwd(), "VITE_").VITE_API_URL || DEFAULT_API_URL;
  return {
    plugins: [react(), cspMeta(apiUrl)],
    define: { "import.meta.env.VITE_API_URL": JSON.stringify(apiUrl) },
    // Nothing is inlined as a data: URI: the policy only allows files from this origin.
    build: { sourcemap: false, assetsInlineLimit: 0 },
    test: { include: ["src/**/*.test.ts"] },
  };
});
