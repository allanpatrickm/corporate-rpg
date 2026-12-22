/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Baloo 2"', '"Trebuchet MS"', 'system-ui', 'sans-serif'],
        body: ['Nunito', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      colors: {
        bg: 'var(--bg)',
        bg2: 'var(--bg2)',
        card: 'var(--card)',
        tx: 'var(--tx)',
        mut: 'var(--mut)',
        bd: 'var(--bd)',
        bd2: 'var(--bd2)',
        ac: 'var(--ac)',
        ac2: 'var(--ac2)',
        gold: 'var(--gold)',
        gold2: 'var(--gold2)',
        coral: 'var(--coral)',
        mint: 'var(--mint)',
        teal: 'var(--teal)',
        violet: 'var(--violet)',
        pink: 'var(--pink)',
        orange: 'var(--orange)',
      },
    },
  },
  plugins: [],
};
