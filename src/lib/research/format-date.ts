const eventDateFormatter = new Intl.DateTimeFormat('en-US', {
	weekday: 'short',
	month: 'long',
	day: 'numeric',
	year: 'numeric',
	timeZone: 'UTC'
});

export function formatEventDate(date: string): string {
	// The archive stores a calendar date without a time zone.
	return eventDateFormatter.format(new Date(`${date}T00:00:00Z`)).replace(', ', '. ');
}
