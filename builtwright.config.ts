import { defineConfig } from "builtwright";

export default defineConfig({
  app: {
    command: "python3 -m http.server 49317 --bind 127.0.0.1",
    url: "http://127.0.0.1:49317",
  },
  coverage: { include: ["*.html", "*.js", "*.css"] },
});
