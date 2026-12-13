import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { existsSync } from "node:fs";

// Match production directory indexes for the static, crawlable project pages.
const staticPageIndexes = () => ({
  name: "static-page-indexes",
  configureServer(server: { middlewares: { use: (handler: (req: { url?: string }, res: unknown, next: () => void) => void) => void } }) {
    server.middlewares.use((req, _res, next) => {
      const [pathname, query] = (req.url ?? "").split("?");
      if (/^\/(projetos(?:\/[a-z0-9-]+)?|arquitetura-para-clinicas|lta-vigilancia-sanitaria-em-[a-z-]+|viabilidade-do-imovel|regularizacao-sanitaria)\/$/.test(pathname)
        && existsSync(path.join(__dirname, "public", pathname, "index.html"))) {
        req.url = `${pathname}index.html${query ? `?${query}` : ""}`;
      }
      next();
    });
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "0.0.0.0",
    port: 8080,
  },
  plugins: [staticPageIndexes(), react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
