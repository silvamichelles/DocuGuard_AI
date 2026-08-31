/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        trust: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          500: '#14b8a6', // Emerald / Trust Green accent
          600: '#0d9488',
          700: '#0f766e',
        },
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6', // Primary Blue
          600: '#2563eb',
          700: '#1d4ed8',
          900: '#1e3a8a',
        },
        surface: {
          50: '#f8fafc', // Main background
          100: '#f1f5f9', // Slightly darker surface
          200: '#e2e8f0', // Borders
          900: '#0f172a', // Main text
        }
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        'lift': '0 10px 40px -10px rgba(0, 0, 0, 0.08)',
      },
      keyframes: {
        scan: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(18rem)' }, // Adjust distance based on card height
        }
      }
    },
  },
  plugins: [],
}