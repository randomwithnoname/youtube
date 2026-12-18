const fs = require('fs');
const path = require('path');

describe('Hide animated thumbnails option', () => {
	let generalCss;
	let generalMenu;

	beforeAll(() => {
		generalCss = fs.readFileSync(
			path.join(__dirname, '../../js&css/extension/www.youtube.com/general/general.css'),
			'utf8'
		);
		generalMenu = fs.readFileSync(
			path.join(__dirname, '../../menu/skeleton-parts/general.js'),
			'utf8'
		);
	});

	test('targets the current thumbnail hover-preview overlay', () => {
		expect(generalMenu).toContain('hide_animated_thumbnails');
		expect(generalCss).toContain(
			"html[it-hide-animated-thumbnails='true'] .ytwTopLandscapeImageLayoutViewModelHostImageHoverOverlayContainer"
		);
	});
});
