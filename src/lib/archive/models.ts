import type { AttireCategory } from '../core/attire';
import type { HexColor, StudioConfiguration } from '../core/models';

export const archiveSchemaVersion = 1;
export const eventTypes = ['ppv', 'television', 'house-show', 'special-event', 'other'] as const;
export const appearanceTypes = [
	'match',
	'interview',
	'promo',
	'posedown',
	'run-in',
	'ceremonial',
	'other'
] as const;
export const researchStatuses = ['unresearched', 'in-progress', 'partial', 'verified'] as const;
export const verificationStatuses = ['unverified', 'partial', 'verified'] as const;
export const referenceTypes = [
	'photo',
	'screenshot',
	'video',
	'webpage',
	'event-results',
	'magazine',
	'other'
] as const;

type VerificationStatus = (typeof verificationStatuses)[number];

export type ResearchReference = {
	id: string;
	type: (typeof referenceTypes)[number];
	title: string;
	scope: 'event-history' | 'appearance-details';
	visualKind?: 'image-source' | 'visual-lead' | 'documentary';
	url?: string;
	directImageUrl?: string;
	localImagePath?: string;
	videoTimestamp?: string;
	page?: string;
	credit?: string;
	accessedOn?: string;
	verificationStatus: VerificationStatus;
	notes?: string[];
};

export type HistoricalObservations = {
	// Null means not mapped/researched. Known regions may independently be unknown.
	paint: Record<string, HexColor | null> | null;
	outline: { enabled: boolean | null; color: HexColor | null; size: number | null } | null;
	// Null = unknown; [] = confirmed absent; [null] = one observed, unknown color.
	attire: Record<AttireCategory, (HexColor | null)[] | null>;
};

export type ArchiveLook = {
	id: string;
	description?: string;
	configuration: StudioConfiguration | null;
	observations: HistoricalObservations;
	verificationStatus: VerificationStatus;
	references: ResearchReference[];
	assumptions?: string[];
	notes?: string[];
};

export type ArchiveAppearance = {
	id: string;
	type: (typeof appearanceTypes)[number];
	description: string;
	opponents?: string[];
	participants?: string[];
	broadcastStatus: 'televised' | 'dark' | 'unknown';
	researchStatus: (typeof researchStatuses)[number];
	looks: ArchiveLook[];
	references: ResearchReference[];
	notes?: string[];
};

export type ArchiveEvent = {
	archiveSchemaVersion: typeof archiveSchemaVersion;
	id: string;
	name: string;
	date: string;
	broadcastDate?: string;
	promotion: string;
	eventType: (typeof eventTypes)[number];
	venue?: string;
	location?: string;
	references: ResearchReference[];
	appearances: ArchiveAppearance[];
	notes?: string[];
};

export type ValidationIssue = { path: string; message: string };
export type ArchiveResult<T> = { ok: true; value: T } | { ok: false; errors: ValidationIssue[] };
