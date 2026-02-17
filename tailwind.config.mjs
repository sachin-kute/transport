/** @type {import('tailwindcss').Config} */
const config = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: "#0f172a",      // header bg (slate-900)
        primary: "#2563eb",    // buttons
        danger: "#dc2626",     // logout / danger
        background: "#f3f4f6", // page bg
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui"],
      },
    },
  },
  plugins: [],
};

export default config;
