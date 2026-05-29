/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: {
          bg: '#f8fafc',
          border: '#e2e8f0',
          selected: '#3b82f6',
          hover: '#f1f5f9',
        },
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
