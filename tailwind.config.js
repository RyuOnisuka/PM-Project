/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        monday: {
          bg: '#f5f6f8',
          sidebar: '#ffffff',
          primary: '#0073ea',
          status: {
            done: '#00c875',
            working: '#fdab3d',
            stuck: '#e2445c',
            blank: '#c4c4c4',
            review: '#579bfc'
          },
          border: '#e6e9ef',
          text: '#323338',
          textSecondary: '#676879'
        }
      }
    },
  },
  plugins: [],
}
