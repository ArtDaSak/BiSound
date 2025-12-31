import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        lavender: '#ebebff',
        velvetOrchid: '#711c91',
        vividOrchid: '#ea00d9',
        strongCyan: '#0abdc6',
        regalNavy: '#133e7c',
        prussianBlue: '#091833'
      },
      borderRadius: {
        xl2: '1.25rem'
      }
    }
  },
  plugins: []
} satisfies Config;
