import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// - viteSingleFile genera un único dist/index.html, que el back-end de Flask entrega en "/".
// - server.proxy: en desarrollo (npm run dev, puerto 5173) las peticiones a /api se reenvían
//   a la API de Flask en el puerto 5000, así el navegador ve un solo origen y no hay CORS.
// - test: Vitest con un DOM simulado (jsdom).
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: "./",
  server: {
    proxy: {
      "/api": "http://127.0.0.1:5000",
    },
  },
  test: {
    environment: "jsdom",
  },
});
