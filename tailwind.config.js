/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./public/**/*.html', './public/js/**/*.js'],
  theme: {
    extend: {
      colors: {
        apple: {
          blue: '#007AFF',
          blueDark: '#0A84FF',
          green: '#34C759',
          orange: '#FF9500',
          indigo: '#5856D6',
          purple: '#AF52DE',
          red: '#FF3B30'
        }
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          'Inter',
          'system-ui',
          'sans-serif'
        ]
      }
    }
  },
  plugins: []
};
