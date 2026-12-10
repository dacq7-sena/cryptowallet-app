import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// viteSingleFile genera un único dist/index.html que se puede abrir con doble clic, sin
// servidor. La sección test configura Vitest con un DOM simulado (jsdom).
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: "./",
  test: {
    environment: "jsdom",
  },
});
