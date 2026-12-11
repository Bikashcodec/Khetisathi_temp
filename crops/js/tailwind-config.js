// Tailwind CDN settings for the crops page (colours + fonts).
// Loaded right after the Tailwind CDN script in crops.html.
// If the Tailwind CDN could not load (offline), skip quietly instead of throwing an error.
if (typeof tailwind !== 'undefined') tailwind.config = {
  theme: {
    extend: {
      colors: {
        agri: {
          dark: '#1B4332',
          primary: '#2D6A4F',
          medium: '#40916C',
          light: '#D8F3DC',
          pale: '#F1F8F4',
          gold: '#E9C46A',
          bg: '#F8F9FA',
          text: '#1F2922'
        }
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Devanagari', 'system-ui', 'sans-serif']
      }
    }
  }
};
