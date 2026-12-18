const fs = require('fs');
const path = require('path');

describe('Hide thumbnail icons option', () => {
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

	test('targets current channel avatars in video cards and lockups', () => {
		expect(generalMenu).toContain('hide_thumbnail_icon');
		expect(generalCss).toContain("html[it-hide-thumbnail-icon='true']");
		expect(generalCss).toContain('.yt-content-metadata-view-model-wiz__avatar');
		expect(generalCss).toContain('.yt-lockup-metadata-view-model-wiz__avatar');
		expect(generalCss).toContain('yt-lockup-view-model');
	});
});
