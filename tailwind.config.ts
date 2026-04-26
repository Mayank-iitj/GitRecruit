import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      boxShadow: {
        glow: '0 0 0 1px rgba(34, 211, 238, 0.1), 0 24px 80px rgba(2, 6, 23, 0.55)',
      },
    },
  },
  plugins: [],
};

export default config;