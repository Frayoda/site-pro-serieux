import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#ffffff",
          muted: "#b8b8b8",
          faint: "#7d7d7d",
        },
        night: {
          DEFAULT: "#0a0a0a",
          card: "#161616",
          raised: "#1c1c1c",
          line: "#2a2a2a",
        },
        accent: {
          DEFAULT: "#ffff00",
          hover: "#ffff66",
          soft: "rgba(255, 255, 0, 0.12)",
        },
        gold: {
          DEFAULT: "#ffff00",
          soft: "rgba(255, 255, 0, 0.12)",
        },
        danger: {
          DEFAULT: "#ff6b81",
          soft: "rgba(255, 107, 129, 0.12)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 18px 40px rgba(0, 0, 0, 0.35)",
        neon: "0 0 0 3px rgba(255, 255, 0, 0.28), 0 0 28px rgba(255, 255, 0, 0.4)",
        glow: "0 0 22px rgba(255, 255, 0, 0.5), 0 0 48px rgba(255, 255, 0, 0.2)",
      },
      borderRadius: {
        cartoon: "28px",
      },
      maxWidth: {
        site: "72rem",
      },
    },
  },
  plugins: [],
};

export default config;
