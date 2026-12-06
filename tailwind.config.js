/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        dark: {
          950: '#0b0f17', // Plain matte charcoal
          900: '#111827', // Crisp slate-900
          850: '#162032', // Clean solid card background
          800: '#1f293d',
          750: '#28354d',
          700: '#334155', // Standard subtle border
          600: '#475569',
        },
        electric: {
          cyan: '#0284c7', // Professional sky blue
          emerald: '#16a34a', // Standard forest green
          amber: '#d97706', // Plain amber
          violet: '#7c3aed', // Plain violet
          rose: '#e11d48'
        }
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace']
      },
      boxShadow: {
        'glow-emerald': '0 2px 8px rgba(0, 0, 0, 0.3)',
        'glow-cyan': '0 2px 8px rgba(0, 0, 0, 0.3)',
        'glow-amber': '0 2px 8px rgba(0, 0, 0, 0.3)',
        'glow-purple': '0 2px 8px rgba(0, 0, 0, 0.3)',
        'glow-rose': '0 2px 8px rgba(0, 0, 0, 0.3)',
        'card-dark': '0 1px 3px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.05)',
      }
    },
  },
  plugins: [],
}
