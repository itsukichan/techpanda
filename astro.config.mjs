import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import compress from "astro-compress";
import { site } from "./src/site.config";

// https://astro.build/config
export default defineConfig({
  // 公開する URL は src/site.config.ts の site.url
  site: `${site.url}/`,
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
    shikiConfig: {
      theme: "tokyo-night",
      transformers: [
        {
          // 横スクロールを pre から code に移す。pre に描いた窓のヘッダー（3つの丸と言語名）が、コードと一緒に流れないように
          pre(node) {
            node.properties.style = String(node.properties.style ?? "").replace(/overflow-x:\s*auto;?/, "");
            delete node.properties.tabindex;
          },
          code(node) {
            // 横にスクロールできる所は、キーボードでも選べるようにする
            node.properties.tabindex = "0";
          },
        },
      ],
    },
  },
});
