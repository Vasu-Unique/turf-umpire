/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#153D2D',
          50: '#E8F0EC',
          100: '#C9DBD2',
          600: '#1E5540',
          700: '#153D2D',
          800: '#0F2B20',
          900: '#0A1D16',
        },
        lime: {
          400: '#D8F044',
          500: '#C9E22F',
        },
        offwhite: '#F2F3ED',
        ink: '#18251E',
        muted: '#7B867D',
        line: '#E1E5DC',
      },
      fontFamily: {
        sans: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
