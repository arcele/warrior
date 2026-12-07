import { researchMode } from './flags';
export const researchEnabled = researchMode(import.meta.env.VITE_RESEARCH_MODE);

// Defined by Vite from both flags; production builds always replace this with false.
export const localResearchClient =
	import.meta.env.DEV && import.meta.env.WARRIOR_LOCAL_RESEARCH === true;
