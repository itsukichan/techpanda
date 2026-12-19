/** @type {import('tailwindcss').Config} */

// 色・フォントの値は DESIGN.md 3章が正。実際の値は src/styles/global.css の CSS 変数に置き、ここはそれを Tailwind に渡すだけ。
module.exports = {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}"],
  theme: {
    screens: {
      sm: "640px",
      md: "768px",
      lg: "1024px",
    },
    colors: {
      transparent: "transparent",
      current: "currentColor",
      ink: "var(--ink)",
      text: "var(--text)",
      dim: "var(--dim)",
      cyan: "var(--cyan)",
      pink: "var(--pink)",
      amber: "var(--amber)",
      violet: "var(--violet)",
      green: "var(--green)",
    },
    fontFamily: {
      mono: "var(--font-mono)",
      sans: "var(--font-sans)",
    },
    extend: {
      typography: {
        DEFAULT: {
          css: {
            "--tw-prose-body": "var(--text)",
            "--tw-prose-headings": "var(--text)",
            "--tw-prose-lead": "var(--dim)",
            "--tw-prose-links": "var(--cyan)",
            "--tw-prose-bold": "var(--text)",
            "--tw-prose-counters": "var(--dim)",
            "--tw-prose-bullets": "var(--dim)",
            "--tw-prose-hr": "var(--glass-line)",
            "--tw-prose-quotes": "var(--text)",
            "--tw-prose-quote-borders": "var(--violet)",
            "--tw-prose-captions": "var(--dim)",
            "--tw-prose-code": "var(--amber)",
            "--tw-prose-pre-code": "var(--text)",
            "--tw-prose-pre-bg": "rgba(6, 7, 16, 0.7)",
            "--tw-prose-th-borders": "var(--glass-line)",
            "--tw-prose-td-borders": "var(--glass-line)",
            maxWidth: "none",
            lineHeight: "1.9",
            "code::before": { content: '""' },
            "code::after": { content: '""' },
            "blockquote p:first-of-type::before": { content: '""' },
            "blockquote p:last-of-type::after": { content: '""' },
          },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
