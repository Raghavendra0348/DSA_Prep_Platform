export default {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  important: '.liquid-metal-hero',
  corePlugins: { preflight: false, container: false },
  theme: { extend: { colors: {
    background: '#F4F0E8', foreground: '#242321',
    primary: { DEFAULT: '#C7472B', foreground: '#FFFFFF' },
    secondary: { DEFAULT: '#E5DED2', foreground: '#242321' },
    destructive: { DEFAULT: '#dc3545', foreground: '#ffffff' },
    accent: { DEFAULT: '#E5DED2', foreground: '#242321' },
    card: { DEFAULT: '#EBE5DA', foreground: '#242321' },
    muted: { foreground: '#625C54' }, border: '#BDB6AB', input: '#BDB6AB', ring: '#C7472B'
  } } },
  plugins: [],
};
