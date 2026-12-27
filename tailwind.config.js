/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0a2350", 2: "#0e2d62", 3: "#133876", 4: "#18448b" },
        blue: { DEFAULT: "#0b5cad", dark: "#084a8c" },
        sky: { DEFAULT: "#c4e2f6", pale: "#e6f3fb" },
        red: { DEFAULT: "#c8382a" },
        muted: "#40547a",
        line: "#c9d5e6"
      },
      fontFamily: {
        sans: ["var(--font-schibsted)", "Segoe UI", "Arial", "sans-serif"]
      }
    }
  },
  plugins: []
};
