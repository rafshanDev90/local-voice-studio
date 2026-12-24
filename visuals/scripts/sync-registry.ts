import {syncRegistry} from './lib/project-files';

const args = process.argv.slice(2);
const unknown = args.filter((arg) => arg !== '--check');
if (unknown.length > 0) {
	console.error(
		`Unknown option(s): ${unknown.join(', ')}\nUsage: tsx scripts/sync-registry.ts [--check]`,
	);
	process.exitCode = 1;
} else {
	try {
		syncRegistry({check: args.includes('--check')});
	} catch (error) {
		console.error(`Registry sync failed: ${(error as Error).message}`);
		process.exitCode = 1;
	}
}
