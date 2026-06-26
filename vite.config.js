import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        about: resolve(__dirname, "about.html"),
        products: resolve(__dirname, "products.html"),
        contact: resolve(__dirname, "contact.html"),
        salWoodDoorFrames: resolve(__dirname, "sal-wood-door-frames.html"),
        teakWoodDoorFrames: resolve(__dirname, "teak-wood-door-frames.html")
      }
    }
  }
});
