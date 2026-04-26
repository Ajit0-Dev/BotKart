/** @type {import('tailwindcss').Config} */
// Trigger rebuild for Vite cache
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
            },
            colors: {
                brand: {
                    50: '#fff8f3',
                    100: '#fff0e6',
                    200: '#ffe4cc',
                    300: '#ffc99e',
                    400: '#ffad70',
                    500: '#ff8c42',
                    600: '#ff7a2a',
                    700: '#e55100',
                    800: '#b84200',
                    900: '#8d3200',
                    950: '#551d00',
                },
                surface: {
                    50: '#fefdfb',
                    100: '#fef9f3',
                    200: '#f5ede5',
                    300: '#ede3d8',
                    400: '#d4cac0',
                    500: '#a89f96',
                    600: '#8b847c',
                    700: '#6d6759',
                    800: '#504b44',
                    900: '#342f2a',
                    950: '#1a1714',
                },
                primary: {
                    50: '#f0f4ff',
                    100: '#e0e9ff',
                    200: '#c7d9ff',
                    300: '#a8c1ff',
                    400: '#7da3ff',
                    500: '#5580ff',
                    600: '#3b5bde',
                    700: '#2e45c4',
                    800: '#1f2b7f',
                    900: '#141a4d',
                },
                neon: {
                    purple: '#8b5cf6',
                    blue: '#3b82f6',
                    cyan: '#06b6d4',
                    green: '#10b981',
                    pink: '#ec4899',
                    orange: '#ff8c42',
                    red: '#ef4444',
                },
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                'gradient-brand': 'linear-gradient(135deg, #5580ff 0%, #ff8c42 100%)',
                'gradient-hero': 'linear-gradient(180deg, #e0e9ff 0%, #ffe4cc 100%)',
                'gradient-dark': 'linear-gradient(180deg, #fef9f3 0%, #f5ede5 100%)',
                'sidebar-glow': 'radial-gradient(ellipse at 50% 0%, rgba(85,128,255,0.1) 0%, transparent 70%)',
                'hero-glow': 'radial-gradient(circle at 60% 0%, rgba(255,140,66,0.15) 0%, transparent 60%)',
            },
            animation: {
                'fade-in': 'fadeIn 0.4s cubic-bezier(0.16,1,0.3,1)',
                'fade-up': 'fadeUp 0.4s cubic-bezier(0.16,1,0.3,1)',
                'slide-in-left': 'slideInLeft 0.35s cubic-bezier(0.16,1,0.3,1)',
                'slide-in-right': 'slideInRight 0.35s cubic-bezier(0.16,1,0.3,1)',
                'scale-in': 'scaleIn 0.3s cubic-bezier(0.16,1,0.3,1)',
                'bounce-dot': 'bounceDot 1.4s infinite ease-in-out',
                'pulse-glow': 'pulseGlow 2.5s ease-in-out infinite',
                'shimmer': 'shimmer 1.8s linear infinite',
                'float': 'float 3s ease-in-out infinite',
                'spin-slow': 'spin 3s linear infinite',
                'gradient-x': 'gradientX 4s ease infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                fadeUp: {
                    '0%': { opacity: '0', transform: 'translateY(16px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                slideInLeft: {
                    '0%': { opacity: '0', transform: 'translateX(-24px)' },
                    '100%': { opacity: '1', transform: 'translateX(0)' },
                },
                slideInRight: {
                    '0%': { opacity: '0', transform: 'translateX(24px)' },
                    '100%': { opacity: '1', transform: 'translateX(0)' },
                },
                scaleIn: {
                    '0%': { opacity: '0', transform: 'scale(0.92)' },
                    '100%': { opacity: '1', transform: 'scale(1)' },
                },
                bounceDot: {
                    '0%, 80%, 100%': { transform: 'scale(0)', opacity: '0.4' },
                    '40%': { transform: 'scale(1)', opacity: '1' },
                },
                pulseGlow: {
                    '0%, 100%': { boxShadow: '0 0 20px rgba(255,68,5,0.3)', opacity: '0.8' },
                    '50%': { boxShadow: '0 0 40px rgba(255,68,5,0.6)', opacity: '1' },
                },
                shimmer: {
                    '0%': { backgroundPosition: '-200% center' },
                    '100%': { backgroundPosition: '200% center' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-8px)' },
                },
                gradientX: {
                    '0%, 100%': { backgroundPosition: '0% 50%' },
                    '50%': { backgroundPosition: '100% 50%' },
                },
            },
            backdropBlur: { xs: '2px' },
            boxShadow: {
                'glow-sm': '0 2px 8px rgba(85,128,255,0.15)',
                'glow': '0 4px 16px rgba(85,128,255,0.2)',
                'glow-lg': '0 8px 32px rgba(85,128,255,0.25)',
                'glass': '0 4px 16px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.5)',
                'card': '0 2px 8px rgba(0,0,0,0.08)',
                'card-hover': '0 4px 16px rgba(0,0,0,0.12)',
            },
            borderRadius: {
                '2xl': '16px',
                '3xl': '24px',
                '4xl': '32px',
            },
        },
    },
    plugins: [],
}
