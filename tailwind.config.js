/** @type {import('tailwindcss').Config} */
module.exports = {
	darkMode: ['class'],
	content: [
		'./pages/**/*.{ts,tsx}',
		'./components/**/*.{ts,tsx}',
		'./app/**/*.{ts,tsx}',
		'./src/**/*.{ts,tsx}',
	],
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px',
			},
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					50: '#fef2f2',
					100: '#fee2e2',
					200: '#fecaca',
					300: '#fca5a5',
					400: '#f87171',
					500: '#ef4444',
					600: '#dc2626',
					700: '#b91c1c',
					800: '#991b1b',
					900: '#7f1d1d',
					DEFAULT: '#dc2626',
					foreground: '#ffffff',
				},
				neutral: {
					50: '#fafafa',
					100: '#f5f5f5',
					200: '#e5e5e5',
					300: '#d4d4d4',
					400: '#a3a3a3',
					500: '#737373',
					600: '#525252',
					700: '#404040',
					800: '#262626',
					900: '#171717',
				},
				success: {
					500: '#22c55e',
					600: '#16a34a',
					DEFAULT: '#22c55e',
				},
				warning: {
					500: '#f59e0b',
					600: '#d97706',
					DEFAULT: '#f59e0b',
				},
				error: {
					500: '#ef4444',
					600: '#dc2626',
					DEFAULT: '#ef4444',
				},
				info: {
					500: '#3b82f6',
					600: '#2563eb',
					DEFAULT: '#3b82f6',
				},
				secondary: {
					DEFAULT: '#737373',
					foreground: '#ffffff',
				},
				accent: {
					DEFAULT: '#f5f5f5',
					foreground: '#262626',
				},
				destructive: {
					DEFAULT: '#ef4444',
					foreground: '#ffffff',
				},
				muted: {
					DEFAULT: '#f5f5f5',
					foreground: '#737373',
				},
				popover: {
					DEFAULT: '#ffffff',
					foreground: '#262626',
				},
				card: {
					DEFAULT: '#ffffff',
					foreground: '#262626',
				},
			},
			fontFamily: {
				sans: ['Cairo', 'Tajawal', 'sans-serif'],
				arabic: ['Noto Kufi Arabic', 'sans-serif'],
				mono: ['Courier New', 'monospace'],
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
			},
			keyframes: {
				'accordion-down': {
					from: { height: 0 },
					to: { height: 'var(--radix-accordion-content-height)' },
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: 0 },
				},
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
			},
		},
	},
	plugins: [require('tailwindcss-animate')],
}