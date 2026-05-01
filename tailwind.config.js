/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Roboto', 'sans-serif'],
        'charm': ['Charm', 'cursive'],
        'molengo': ['Molengo', 'sans-serif'],
      },
      colors: {
        fondo: '#f4ffeb', 
        celeste: '#9ad0d0',
        marron: '#be8067',
        gris: '#4a5568', 
        marronoscuro: '#572300',
        marron60: 'rgba(190, 128, 103, 0.6)',
        celesteoscuro: '#049BA9'
     
      }
    },
    screens: {
      mq1024: {
        raw: "screen and (max-width: 1024px)",
      },
      mq980: {
          raw: "screen and (max-width: 980px)",
        },
      mq780: {
        raw: "screen and (max-width: 780px)",
      }
    }
    
  },
  plugins: [],
}
