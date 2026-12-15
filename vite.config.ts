import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import pkg from "./package.json";

export default defineConfig({
  base: "/des/",
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version ?? "1.0.0"),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  resolve: {
    alias: {
      "@": "/src",
    },
  },
});
