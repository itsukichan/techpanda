import { defineConfig } from "astro/config";
import compress from "astro-compress";
import { site } from "./src/site.config";

// https://astro.build/config
export default defineConfig({
  // 公開する URL は src/site.config.ts の site.url
  site: `${site.url}/`,
  integrations: [compress()],
  image: {
    service: {
      entrypoint: "astro/assets/services/sharp",
    },
  },
  compressHTML: true,
  // CSS は gzip で 10KB ほどと小さいので HTML に埋め込み、描き始めを待たせない
  build: { inlineStylesheets: "always" },
  vite: {
    build: {
      // CSS をどのブラウザまで動く形で書き出すか。Astro 5 のときと同じ範囲にそろえる。
      // 指定しないと、記事の下の細いバーが使う animation-timeline が、ブラウザの読めない形に縮められて止まる
      cssTarget: ["chrome87", "edge88", "firefox78", "safari14"],
    },
  },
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
