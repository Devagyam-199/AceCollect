/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0F1A2B",
          light: "#17233B",
          lighter: "#22314D",
        },
        paper: "#F5F6F8",
        teal: {
          DEFAULT: "#1F6F6B",
          dark: "#175754",
          light: "#E4F1F0",
        },
        risk: {
          high: "#C2410C",
          highBg: "#FBEAE1",
          medium: "#B45309",
          mediumBg: "#FBF1E1",
          low: "#15803D",
          lowBg: "#E5F5EB",
        },
        border: "#E3E6EC",
        muted: "#5B6478",
        ink2: "#101425",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        sans: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px 0 rgba(16, 20, 37, 0.04), 0 1px 3px 0 rgba(16, 20, 37, 0.06)",
      },
    },
  },
  plugins: [],
};
