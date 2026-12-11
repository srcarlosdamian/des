import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/des/",
  plugins: [react()],
  resolve: {
    alias: {
      "@": "/src",
    },
  },
});
