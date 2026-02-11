/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: {
          black: '#000000',
          dark: '#050505',
          surface: 'rgba(255, 255, 255, 0.05)',
          indigo: '#4f46e5',
          purple: '#c084fc',
          emerald: '#34d399',
          text: '#ffffff',
          textDim: '#9ca3af', // gray-400
        }
      }
    },
  },
  plugins: [],
}
