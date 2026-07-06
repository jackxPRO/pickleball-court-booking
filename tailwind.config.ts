import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          // Dark Green primary palette
          green: {
            DEFAULT: "#0B3D2E",
            50: "#E6F0EB",
            100: "#C2DBD0",
            200: "#8FBBA8",
            300: "#5C9B80",
            400: "#2E6E52",
            500: "#0B3D2E",
            600: "#093425",
            700: "#07281D",
            800: "#051C14",
            900: "#03110C",
          },
          // Gold accent palette
          gold: {
            DEFAULT: "#D4AF37",
            50: "#FBF6E6",
            100: "#F5E9BF",
            200: "#EDD888",
            300: "#E4C651",
            400: "#D4AF37",
            500: "#B8952A",
            600: "#96781F",
            700: "#725B17",
            800: "#4F3F10",
            900: "#2C2308",
          },
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-poppins)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "hero-gradient":
          "linear-gradient(135deg, rgba(3,17,12,0.92) 0%, rgba(11,61,46,0.85) 60%, rgba(7,40,29,0.9) 100%)",
        "gold-gradient": "linear-gradient(135deg, #EDD888 0%, #D4AF37 50%, #B8952A 100%)",
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
        gold: "0 4px 20px 0 rgba(212, 175, 55, 0.35)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.6s ease-out forwards",
        shimmer: "shimmer 1.5s infinite",
        "float-slow": "float-slow 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
