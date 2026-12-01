import type { Config } from "tailwindcss";

// Tailwind is used for layout utilities only. Colors, type and motion are
// CSS custom properties in styles/globals.css.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  plugins: [],
};

export default config;
