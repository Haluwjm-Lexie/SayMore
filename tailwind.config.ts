import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F7F6F2',
        bgAlt: '#F4F1EA',
        surface: '#FFFFFF',
        surface2: '#F7F6F3',
        ink: '#141414',
        ink2: '#5C5C5C',
        ink3: '#9A9A9A',
        line: '#ECEAE4',
        lineStrong: '#E0DDD5',
        primary: '#C9F06B',
        primaryInk: '#141414',
        accentInk: '#1F2233',
        pro: '#26284C',
        proInk: '#F5F3EA',
        gold: '#E8C87A',
        success: '#2FB344',
        warning: '#F2A33C',
        danger: '#E5484D',
        streak: '#FF6B35',
        orange: '#F59A3C',
      },
      borderRadius: {
        xs: '8px',
        sm: '12px',
        md: '16px',
        lg: '20px',
        xl: '28px',
      },
      boxShadow: {
        card: '0 2px 8px rgba(20,20,20,0.04), 0 8px 24px rgba(20,20,20,0.04)',
        float: '0 8px 24px rgba(20,20,20,0.10)',
        mic: '0 8px 20px rgba(31,34,51,0.24)',
      },
      fontSize: {
        display: ['34px', { lineHeight: '42px', fontWeight: '700' }],
        h1: ['24px', { lineHeight: '32px', fontWeight: '700' }],
        h2: ['20px', { lineHeight: '28px', fontWeight: '600' }],
        h3: ['17px', { lineHeight: '24px', fontWeight: '600' }],
        body: ['15px', { lineHeight: '22px' }],
        bodySm: ['13px', { lineHeight: '20px' }],
        caption: ['12px', { lineHeight: '16px' }],
        micro: ['11px', { lineHeight: '14px' }],
        number: ['26px', { lineHeight: '30px', fontWeight: '700' }],
      },
    },
  },
  plugins: [],
};

export default config;
