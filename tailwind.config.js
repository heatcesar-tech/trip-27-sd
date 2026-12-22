/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./public/**/*.html', './public/js/**/*.js'],
  theme: {
    extend: {
      colors: {
        // Legacy Apple palette (preserved for compatibility, adjusted for WCAG AA)
        apple: {
          blue: '#0062CC',
          blueDark: '#5CACFF',
          green: '#1A7F37',
          orange: '#A34D00',
          indigo: '#4B46C6',
          purple: '#7E3AF2',
          red: '#C92A2A'
        },
        // Semantic Minimalist Glassmorphism tokens (CSS-var backed with alpha support)
        canvas: 'rgb(var(--bg-canvas-rgb) / <alpha-value>)',
        accent: {
          DEFAULT: 'rgb(var(--accent-rgb) / <alpha-value>)',
          hover: 'rgb(var(--accent-hover-rgb) / <alpha-value>)',
          solid: 'rgb(var(--accent-solid-rgb) / <alpha-value>)',
          'solid-hover': 'rgb(var(--accent-solid-hover-rgb) / <alpha-value>)'
        },
        ink: {
          primary: 'rgb(var(--text-primary-rgb) / <alpha-value>)',
          secondary: 'rgb(var(--text-secondary-rgb) / <alpha-value>)',
          muted: 'rgb(var(--text-muted-rgb) / <alpha-value>)'
        },
        status: {
          success: 'rgb(var(--color-success-rgb) / <alpha-value>)',
          'success-solid': 'rgb(var(--color-success-solid-rgb) / <alpha-value>)',
          warning: 'rgb(var(--color-warning-rgb) / <alpha-value>)',
          'warning-solid': 'rgb(var(--color-warning-solid-rgb) / <alpha-value>)',
          danger: 'rgb(var(--color-danger-rgb) / <alpha-value>)',
          'danger-solid': 'rgb(var(--color-danger-solid-rgb) / <alpha-value>)',
          indigo: 'rgb(var(--color-indigo-rgb) / <alpha-value>)',
          teal: 'rgb(var(--color-teal-rgb) / <alpha-value>)'
        }
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Text"',
          'system-ui',
          'sans-serif'
        ]
      },
      fontSize: {
        title: ['var(--text-title)', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '700' }],
        heading: ['var(--text-heading)', { lineHeight: '1.3', letterSpacing: '-0.015em', fontWeight: '600' }],
        body: ['var(--text-body)', { lineHeight: '1.5', fontWeight: '400' }],
        caption: ['var(--text-caption)', { lineHeight: '1.4', fontWeight: '500' }],
        micro: ['var(--text-micro)', { lineHeight: '1.35', fontWeight: '500' }]
      },
      borderRadius: {
        'ui-sm': 'var(--radius-sm)',
        'ui-md': 'var(--radius-md)',
        'ui-lg': 'var(--radius-lg)',
        'ui-xl': 'var(--radius-xl)',
        'ui-pill': 'var(--radius-pill)'
      },
      boxShadow: {
        glass: 'var(--glass-shadow)',
        'glass-float': 'var(--glass-shadow-float)',
        'glass-card': 'var(--glass-shadow-card)'
      },
      transitionDuration: {
        fast: '150ms',
        ui: '200ms',
        slow: '250ms'
      }
    }
  },
  plugins: []
};
