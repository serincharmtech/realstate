import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        // Body uses the phone's own font (nothing to download on slow data);
        // only headings and prices load a web font.
        sans: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Noto Sans', 'Noto Sans Devanagari', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'Noto Sans Devanagari', 'sans-serif'],
      },
      colors: {
        ink: { DEFAULT: '#141513', soft: '#232522', line: '#3b3e39' },
        concrete: { DEFAULT: '#e9eae6', deep: '#d6d8d2' },
        stone: { DEFAULT: '#5a5e57', light: '#b3b7ae' },
        // The yellow used to draw plot boundaries on aerial photos. It marks
        // boundaries and the main action, nothing else.
        survey: { DEFAULT: '#ffd90f', deep: '#f2c900' },
        line: '#d6d8d2',
        danger: '#b3261e',
        whatsapp: '#14803c',
      },
    },
  },
  plugins: [],
};
export default config;
