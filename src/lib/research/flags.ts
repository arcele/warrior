export const researchMode = (value: unknown) => value === 'true';
export const isLoopback = (address: string | undefined) =>
	address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1';

export function localWritesEnabled(options: {
	command: string;
	preview?: boolean;
	research: unknown;
	local: unknown;
}) {
	return (
		options.command === 'serve' &&
		!options.preview &&
		researchMode(options.research) &&
		researchMode(options.local)
	);
}
