export const site = {
	name: 'WarriorMask',
	origin: 'https://warriormask.com',
	tagline: 'Iconic looks. Endless possibilities.',
	title: 'WarriorMask | Ultimate Warrior Face Paint Studio',
	description:
		"Explore Ultimate Warrior's iconic face paint and ring attire throughout his career. Create, customize and share your own Warrior looks.",
	social: {
		image: '/social-card.png',
		width: 1200,
		height: 630,
		alt: 'WarriorMask wordmark and neon Ultimate Warrior face paint on a dark background'
	}
} as const;

export const sitePages = {
	studio: { path: '/', title: site.title, description: site.description },
	gallery: {
		path: '/gallery',
		title: `Ultimate Warrior Face Paint Gallery | ${site.name}`,
		description:
			"Discover Ultimate Warrior's face paint and ring attire through a chronological gallery of reconstructed looks from his legendary wrestling career."
	},
	collection: {
		path: '/collection',
		title: `Historical Collection | ${site.name}`,
		description:
			"Research, document and review reconstructions of Ultimate Warrior's historical looks."
	}
} as const;
