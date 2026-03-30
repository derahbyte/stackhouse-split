import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./data/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: "#eef4f1",
          muted: "#f4f7f4",
          card: "#ffffff",
          border: "#d5dfda",
          strong: "#14231f"
        },
        brand: {
          50: "#eef8f4",
          100: "#d6ebe2",
          200: "#b5dacc",
          300: "#8cc4b1",
          400: "#64a78f",
          500: "#417869",
          600: "#305c50",
          700: "#274b42",
          800: "#223c36",
          900: "#1d322e"
        },
        mint: "#98d2be",
        coral: "#dc8b6f",
        gold: "#d7b36a"
      },
      boxShadow: {
        card: "0 22px 70px rgba(20, 35, 31, 0.08)",
        soft: "0 10px 28px rgba(65, 120, 105, 0.18)"
      },
      borderRadius: {
        "4xl": "2rem"
      },
      backgroundImage: {
        "hero-glow":
          "radial-gradient(circle at top left, rgba(65, 120, 105, 0.18), transparent 35%), radial-gradient(circle at top right, rgba(152, 210, 190, 0.18), transparent 28%)"
      }
    }
  },
  plugins: []
};

export default config;
