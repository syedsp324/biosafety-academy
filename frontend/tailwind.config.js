/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        biosafe: {
          green: {
            DEFAULT: '#1D9E75',
            light: '#E1F5EE',
            mid: '#0F6E56',
            dark: '#085041',
            darkest: '#04342C'
          },
          amber: {
            DEFAULT: '#BA7517',
            light: '#FAEEDA'
          },
          red: {
            DEFAULT: '#A32D2D',
            light: '#FCEBEB'
          },
          blue: {
            DEFAULT: '#185FA5',
            light: '#E6F1FB'
          },
          coral: {
            DEFAULT: '#D85A30',
            light: '#FAECE7'
          },
          gray: {
            DEFAULT: '#5F5E5A',
            light: '#F1EFE8'
          },
          bg: '#f8f9f6',
          card: '#ffffff',
          border: '#e4e4df',
          text: '#1a1a18',
          muted: '#6b6b66'
        }
      },
      fontFamily: {
        space: ['Space Grotesk', 'sans-serif'],
        mono: ['DM Mono', 'monospace']
      },
      borderRadius: {
        'biosafe-sm': '10px',
        'biosafe-lg': '14px'
      }
    },
  },
  plugins: [],
}
