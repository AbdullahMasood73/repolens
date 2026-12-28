import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#080b12",
        panel: "#101520",
        border: "#252c3a",
        muted: "#8b95a7",
        brand: "#8b5cf6",
        cyan: "#22d3ee"
      },
      boxShadow: {
        glow: "0 0 50px rgba(139,92,246,.18)"
      }
    }
  },
  plugins: []
} satisfies Config;
