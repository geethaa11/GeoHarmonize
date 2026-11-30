/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#101B2D",
          900: "#0B1320",
          800: "#14213D",
          700: "#1B2A45",
          600: "#26385A",
          500: "#475569"
        },
        paper: {
          DEFAULT: "#F5F5F0",
          card: "#FFFFFF",
          subtle: "#FAFAF7",
          dim: "#E8E9E1"
        },
        seal: {
          DEFAULT: "#B08D3E",
          light: "#D4B46A",
          dark: "#8A6C2D"
        },
        contour: {
          DEFAULT: "#2E6F6F",
          light: "#4D8B8B",
          dark: "#1E5252"
        },
        amberwarn: {
          DEFAULT: "#B45309",
          light: "#D97706"
        },
        alert: {
          DEFAULT: "#B54834",
          dark: "#923524"
        }
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["IBM Plex Sans", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"]
      },
      backgroundImage: {
        contours:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='0 0 240 240'%3E%3Cg fill='none' stroke='%23101B2D' stroke-opacity='0.035' stroke-width='1'%3E%3Ccircle cx='120' cy='120' r='36'/%3E%3Ccircle cx='120' cy='120' r='66'/%3E%3Ccircle cx='120' cy='120' r='96'/%3E%3Ccircle cx='120' cy='120' r='126'/%3E%3C/g%3E%3C/svg%3E\")"
      }
    }
  },
  plugins: []
};
