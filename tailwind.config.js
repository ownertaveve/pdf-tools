/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316', // Primary Orange Accent
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
          950: '#431407',
        },
        // Layered Surface System for Dark Mode (Deep Navy/Slate Charcoal)
        dark: {
          bg: '#090d16',        // Base canvas
          surface: '#111827',   // Card background
          elevated: '#1f293d',  // Elevated panel / dropdown / modal
          subtle: '#182235',    // Subtle background
          border: '#1e2d42',    // Crisp border
          borderHover: '#2d405e',
          text: '#f8fafc',
          muted: '#94a3b8',
          dim: '#64748b',
        },
        // Soft Surface System for Light Mode (Slight Off-White Comfort)
        light: {
          bg: '#f8fafc',        // Soft off-white base canvas
          surface: '#ffffff',   // Crisp white card
          elevated: '#ffffff',
          subtle: '#f1f5f9',    // Subtle background fill
          border: '#e2e8f0',    // Clean border
          borderHover: '#cbd5e1',
          text: '#0f172a',
          muted: '#64748b',
          dim: '#94a3b8',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'subtle-sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'subtle-md': '0 4px 6px -1px rgba(0, 0, 0, 0.06), 0 2px 4px -1px rgba(0, 0, 0, 0.04)',
        'subtle-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.03)',
        'subtle-xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        'orange-glow': '0 0 20px -3px rgba(249, 115, 22, 0.25)',
        'orange-glow-lg': '0 0 30px -4px rgba(249, 115, 22, 0.35)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'zoom-in': 'zoomIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'pulse-subtle': 'pulseSubtle 2s infinite ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        zoomIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        }
      }
    },
  },
  plugins: [],
}
