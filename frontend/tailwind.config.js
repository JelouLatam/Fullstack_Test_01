/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        winter: {
          light: "#34A3FF",     
          medium: "#1A73E8",    
          dark: "#1557B0",       
          darkest: "#0F172A", 
        },
        primary: {
          50: "#e8f2ff",
          100: "#d0e5ff",
          200: "#a1cbff",
          300: "#72b1ff",
          400: "#1A73E8", 
          500: "#1557B0",
          600: "#10428a",
          700: "#0b2e64",
          800: "#06193e",
          900: "#0F172A",
        },
        secondary: {
          50: "#e6efff",
          100: "#ccdfff",
          200: "#99bfff",
          300: "#669fff",
          400: "#1557B0",
          500: "#10428a",
          600: "#0c2e64",
          700: "#081a3e",
          800: "#040618",
          900: "#0F172A",
        },
        light: {
          50: "#e6f4ff",
          100: "#cce9ff",
          200: "#99d3ff",
          300: "#66bdff",
          400: "#34A3FF", 
          500: "#1A73E8",
          600: "#1557B0",
          700: "#10428a",
          800: "#0b2e64",
          900: "#06193e",
        },
        lw: {
          blue: "#1A73E8",
          "blue-hover": "#1557B0",
          "blue-light": "#34A3FF",
          "blue-dark": "#0F172A",
          cyan: "#34A3FF",
          gray: "#E2E8F0",
          "gray-dark": "#1557B0",
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.04)',
        'card': '0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.06)',
        'card-hover': '0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.06)',
      },
    },
  },
  plugins: [],
};

