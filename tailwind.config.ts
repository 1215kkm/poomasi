import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // 살구빛(apricot) — 따뜻한 동네 브랜드 색
        primary: {
          50: "#fff3ed",
          100: "#ffe4d6",
          200: "#ffc9ae",
          300: "#ffa97e",
          400: "#ff8c57",
          500: "#ff7a45",
          600: "#f2652f",
          700: "#d2521f",
          800: "#a83f18",
          900: "#7c2f12",
        },
        // 민트 — 보조 강조색 (참여/긍정)
        mint: {
          50: "#e9f8f2",
          100: "#c9efe1",
          200: "#9fe3cc",
          300: "#6fd4b3",
          400: "#3cc9a0",
          500: "#17b890",
          600: "#12a07d",
          700: "#0e8064",
        },
      },
      borderRadius: {
        "2xl": "1.1rem",
        "3xl": "1.6rem",
      },
      boxShadow: {
        soft: "0 14px 30px -22px rgba(80, 50, 30, 0.45)",
        "soft-lg": "0 22px 44px -26px rgba(80, 50, 30, 0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
