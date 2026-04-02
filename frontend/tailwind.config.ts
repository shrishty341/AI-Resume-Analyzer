import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#07111f",
        tide: "#0e7490",
        sand: "#f7efe5",
        coral: "#f97316",
        mist: "#d9f3f8"
      },
      boxShadow: {
        panel: "0 24px 60px rgba(7, 17, 31, 0.12)"
      },
      fontFamily: {
        display: ["Georgia", "serif"],
        sans: ["Segoe UI", "sans-serif"]
      }
    }
  },
  plugins: []
};

export default config;

