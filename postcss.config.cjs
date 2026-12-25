// Tailwind CSS 3 を PostCSS から直接読む（@astrojs/tailwind は Astro 6 以降に対応していないため）
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
