import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const ORIGIN = "https://abdullahsultan.tech";
const LASTMOD = new Date().toISOString().slice(0, 10);

const ROUTES = [
  {
    path: "/",
    changefreq: "weekly",
    priority: "1.0",
    images: [
      {
        loc: `${ORIGIN}/og-v6.jpg`,
        title: "Abdullah Sultan | Machine Learning, AI and Startups",
        caption: "Abdullah Sultan speaking on stage at Z Combinator in Riyadh",
      },
      {
        loc: `${ORIGIN}/images/portraits/portrait-stage.jpg`,
        title: "Abdullah Sultan speaking on stage at Z Combinator",
        caption: "Abdullah M. Sultan presenting Z Combinator in Riyadh, Saudi Arabia",
      },
      {
        loc: `${ORIGIN}/images/portraits/portrait-night.jpg`,
        title: "Abdullah Sultan portrait",
        caption: "Portrait of Abdullah Sultan in Riyadh, Saudi Arabia",
      },
      {
        loc: `${ORIGIN}/images/myimage.jpg`,
        title: "Abdullah M. Sultan profile photo",
        caption: "Abdullah Muhammad Sultan (amsultan), student founder and machine learning researcher",
      },
    ],
  },
  { path: "/resume", changefreq: "monthly", priority: "0.9", images: [] },
  { path: "/links", changefreq: "monthly", priority: "0.8", images: [] },
];

function escapeXml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function sitemapXml() {
  const urls = ROUTES.map(({ path, changefreq, priority, images }) => {
    const imgTags = images
      .map(
        (img) =>
          `\n    <image:image>\n      <image:loc>${img.loc}</image:loc>\n      <image:title>${escapeXml(img.title)}</image:title>\n      <image:caption>${escapeXml(img.caption)}</image:caption>\n    </image:image>`,
      )
      .join("");
    return `  <url>\n    <loc>${ORIGIN}${path === "/" ? "/" : path}</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>${imgTags}\n  </url>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;
}

function rewrite(req) {
  const [path, query] = (req.url || "/").split("?");
  const bare = path.replace(/\/$/, "") || "/";
  if (bare === "/work" || bare === "/life") return { redirect: bare === "/life" ? "/#life" : "/" };
  if (bare === "/resume") return { url: "/resume.html" + (query ? `?${query}` : "") };
  if (bare === "/links") return { url: "/links.html" + (query ? `?${query}` : "") };
  if (path === "/sitemap.xml") return { sitemap: true };
  return null;
}

function siteRoutes() {
  const handle = (req, res, next) => {
    const hit = rewrite(req);
    if (!hit) return next();
    if (hit.redirect) {
      res.statusCode = 308;
      res.setHeader("Location", hit.redirect);
      res.end();
      return;
    }
    if (hit.sitemap) {
      res.setHeader("Content-Type", "application/xml");
      res.end(sitemapXml());
      return;
    }
    req.url = hit.url;
    next();
  };
  return {
    name: "site-routes",
    configureServer(server) {
      server.middlewares.use(handle);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handle);
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemapXml() });
    },
  };
}

export default defineConfig({
  appType: "mpa",
  plugins: [react(), tailwindcss(), siteRoutes()],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "src"),
    },
  },
  build: {
    sourcemap: false,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        links: resolve(import.meta.dirname, "links.html"),
        notFound: resolve(import.meta.dirname, "404.html"),
        resume: resolve(import.meta.dirname, "resume.html"),
      },
    },
  },
});
