import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#F7F2E9",
        charcoal: "#242321",
        burgundy: {
          DEFAULT: "#7E2939",
          hover: "#661E2C",
          light: "#F5EBEF",
          deep: "#4D1520",
        },
        parchment: {
          DEFAULT: "#B7A58B",
          light: "#EFE8DC",
          dark: "#8C7C65",
        },
        secondaryText: "#75695D",
        subtleBorder: "#DDD5C9",
      },
      fontFamily: {
        serif: ["var(--font-dm-serif)", "Georgia", "Cambria", "serif"],
        sans: ["var(--font-inter)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
      boxShadow: {
        subtle: "0 1px 3px rgba(36, 35, 33, 0.05)",
        card: "0 4px 12px rgba(36, 35, 33, 0.04), 0 1px 2px rgba(36, 35, 33, 0.06)",
        dropdown: "0 8px 24px rgba(36, 35, 33, 0.08)",
      },
    },
  },
  plugins: [],
};
export default config;
