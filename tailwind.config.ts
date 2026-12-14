import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { navy: { DEFAULT: "#111827", 800: "#0B1020", 700: "#1B2438" }, brand: "#7547F5", lime: "#A3E635", paper: "#F8FAFC" },
    fontFamily: { display: ["'Space Grotesk Variable'", "system-ui", "sans-serif"], sans: ["'Inter Variable'", "system-ui", "sans-serif"] },
    keyframes: {
      float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
      mesh: { "0%": { backgroundPosition: "0% 0%" }, "100%": { backgroundPosition: "100% 100%" } },
      marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
      shimmer: { to: { backgroundPosition: "200% center" } },
      ping2: { "0%": { transform: "scale(1)", opacity: ".7" }, "100%": { transform: "scale(2.4)", opacity: "0" } },
      drift: { "0%,100%": { transform: "translate(0,0) rotate(0)" }, "50%": { transform: "translate(14px,-18px) rotate(8deg)" } },
      draw: { to: { strokeDashoffset: "0" } },
    },
    animation: {
      float: "float 6s ease-in-out infinite", ping2: "ping2 2s cubic-bezier(0,0,.2,1) infinite",
      drift: "drift 9s ease-in-out infinite", draw: "draw 2.2s ease-out .9s forwards",
    },
  } },
  plugins: [],
};
export default config;
