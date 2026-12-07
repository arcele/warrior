export const palette = {
	lime: { label: 'Lime', color: '#A4EF20' },
	pink: { label: 'Pink', color: '#FF319F' },
	yellow: { label: 'Yellow', color: '#FFE52B' },
	orange: { label: 'Orange', color: '#FF831D' },
	red: { label: 'Red', color: '#E63138' },
	blue: { label: 'Blue', color: '#287BFF' },
	cyan: { label: 'Cyan', color: '#25D6E7' },
	purple: { label: 'Purple', color: '#913FDC' },
	white: { label: 'White', color: '#FFFFFF' },
	black: { label: 'Black', color: '#17171B' },
	mint: { label: 'Neon Mint', color: '#3BFF9B' },
	peach: { label: 'Peach', color: '#EAC0A8' }
} as const;

// Keep the historical placeholder hex in stored looks and interpret it at render time.
export const isTransparentPaint = (color: string | undefined) =>
	color?.toUpperCase() === palette.peach.color;
