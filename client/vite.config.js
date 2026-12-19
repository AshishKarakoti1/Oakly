import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        // Keep the HTTP client cacheable across storefront updates.
        codeSplitting: {
          groups: [
            {
              name: "axios",
              test: /[\\/]node_modules[\\/]axios[\\/]/,
            },
          ],
        },
      },
    },
  },
});
