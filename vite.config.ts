import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Relative paths, so the build works from /idle-state/ on GitHub Pages.
  base: "./",
  plugins: [react()],
});
