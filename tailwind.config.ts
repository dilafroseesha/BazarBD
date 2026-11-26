import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#f85606",
          50: "#fff4ed",
          100: "#ffe5d4",
          200: "#ffc8a8",
          300: "#ffa170",
          400: "#ff6d36",
          500: "#f85606",
          600: "#e94506",
          700: "#c13407",
          800: "#992a0e",
          900: "#7b260f",
        },
        ink: "#1a1a1a",
        muted: "#6b7280",
        surface: "#f5f5f5",
      },
      boxShadow: {
        card: "0 1px 2px rgba(0,0,0,.06), 0 1px 8px rgba(0,0,0,.04)",
        lift: "0 8px 24px rgba(0,0,0,.12)",
      },
      maxWidth: {
        shell: "1240px",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "fade-up": "fade-up .4s ease-out both",
        shimmer: "shimmer 1.6s linear infinite",
        marquee: "marquee 24s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
