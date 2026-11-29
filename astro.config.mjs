import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://gagan-km.github.io",
  vite: {
    plugins: [tailwindcss()],
  },
});
