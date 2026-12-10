/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        mousse: {
          DEFAULT: '#2E4036',
          dark: '#1F2C25',
          deep: '#15201A',
          light: '#3D5447',
          surface: '#24332B'
        },
        argile: {
          DEFAULT: '#CC5833',
          hover: '#B54B28',
          light: '#DE704D',
          glow: 'rgba(204, 88, 51, 0.25)'
        },
        creme: {
          DEFAULT: '#F2F0E9',
          light: '#FAF9F5',
          card: '#F6F4ED',
          border: '#E3DFD3',
          dark: '#E0DDD2'
        },
        charbon: {
          DEFAULT: '#1A1A1A',
          deep: '#121212',
          light: '#2D2D2D'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Outfit"', 'sans-serif'],
        outfit: ['"Outfit"', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      borderRadius: {
        '2rem': '2rem',
        '2.5rem': '2.5rem',
        '3rem': '3rem',
        '4rem': '4rem',
      },
      transitionTimingFunction: {
        'magnetic': 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        'elastic-card': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      }
    },
  },
  plugins: [],
}
