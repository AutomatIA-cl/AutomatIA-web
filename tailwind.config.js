/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./privacidad.html",
    "./terminos.html"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0A1628',
          navyDark: '#060D18',
          surface: '#0F172A',
          zinc: '#09090B',
          gold: '#F5A623',
          teal: '#00B8A9',
          silver: '#C8D0DC',
          light: '#F8FAFC',
          whatsapp: '#128C7E',
          whatsappHover: '#0E7468'
        }
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      }
    }
  },
  plugins: []
};
