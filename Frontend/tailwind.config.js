// tailwind.config.js

/** @type {import('tailwindcss').Config} */
module.exports = {
  // CRITICAL: This content array must list all files that contain Tailwind classes.
  // It ensures the build process finds classes in your React TSX components.
  content: [
    "./index.html", // Standard React/Vite entry point
    "./src/**/*.{js,jsx,ts,tsx}", // Scans all files inside the src folder
  ],
  theme: {
    extend: {
      // Optional: Extend theme colors or fonts here if needed
      // (Though Poppins is handled in App.css/index.css)
    },
  },
  plugins: [],
}