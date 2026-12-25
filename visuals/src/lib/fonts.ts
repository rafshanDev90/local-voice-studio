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
	{
		family: 'Instrument Serif',
		url: staticFile('fonts/instrument-serif-latin-400-normal.woff2'),
		weight: '400',
		style: 'normal',
	},
	{
		family: 'Instrument Serif',
		url: staticFile('fonts/instrument-serif-latin-400-italic.woff2'),
		weight: '400',
		style: 'italic',
	},
	{
		// Variable font: one file covers 400-700
		family: 'Inter',
		url: staticFile('fonts/inter-latin-variable.woff2'),
		weight: '100 900',
		style: 'normal',
	},
] as const;

for (const font of fontFiles) {
	void loadFont({
		family: font.family,
		url: font.url,
		weight: font.weight,
		style: 'style' in font ? font.style : 'normal',
	});
}
