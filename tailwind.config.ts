import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#8B1220", dark: "#640B16", 50: "#FBF2F2" },
        gold: { DEFAULT: "#C9A24B", light: "#EBD9A4", dark: "#8F6F24" },
        cream: "#FBF8F1",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
