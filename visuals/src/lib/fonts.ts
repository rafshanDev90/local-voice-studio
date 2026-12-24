import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Local WOFF2 files are bundled in public/fonts so renders never depend on
// fetching Google Fonts. loadFont() registers delayRender() automatically.
const fontFiles = [
	{
		family: 'Anton',
		url: staticFile('fonts/anton-latin-400-normal.woff2'),
		weight: '400',
	},
	{
		family: 'Barlow Condensed',
		url: staticFile('fonts/barlow-condensed-latin-600-normal.woff2'),
		weight: '600',
	},
	{
		family: 'Barlow Condensed',
		url: staticFile('fonts/barlow-condensed-latin-700-normal.woff2'),
		weight: '700',
	},
	{
		family: 'Barlow Condensed',
		url: staticFile('fonts/barlow-condensed-latin-800-normal.woff2'),
		weight: '800',
	},
	{
		family: 'Barlow Condensed',
		url: staticFile('fonts/barlow-condensed-latin-900-normal.woff2'),
		weight: '900',
	},
	{
		family: 'JetBrains Mono',
		url: staticFile('fonts/jetbrains-mono-latin-600-normal.woff2'),
		weight: '600',
	},
	{
		family: 'JetBrains Mono',
		url: staticFile('fonts/jetbrains-mono-latin-700-normal.woff2'),
		weight: '700',
	},
] as const;

for (const font of fontFiles) {
	void loadFont({...font, style: 'normal'});
}
