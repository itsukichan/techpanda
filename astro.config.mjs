import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import compress from "astro-compress";

// https://astro.build/config
export default defineConfig({
  site: "https://techpanda.netlify.app/",
  integrations: [
    tailwind({
      config: { applyBaseStyles: false },
    }),
    compress(),
  ],
  image: {
    service: {
      entrypoint: "astro/assets/services/sharp",
    },
  },
  compressHTML: true,
  // CSS は gzip で 10KB ほどと小さいので HTML に埋め込み、描き始めを待たせない
  build: { inlineStylesheets: "always" },
  markdown: {
    // 記事のコードブロックの配色。サイトの藍色の背景に合わせる
    shikiConfig: { theme: "tokyo-night" },
  },
});
