/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: "#FAF8F5",
        ink: "#2B2B2B",
        muted: "#6B6862",
        line: "#E6E1D9",
        brand: { DEFAULT: "#2F7D62", dark: "#24614C", soft: "#E3F0EA" },
        caution: { DEFAULT: "#F2B544", soft: "#FDF1D6", ink: "#8A5A00" },
      },
      fontFamily: { sans: ['"Zen Maru Gothic"', "system-ui", "sans-serif"] },
      fontSize: { base: ["17px", "1.7"] },
    },
  },
  plugins: [],
};
