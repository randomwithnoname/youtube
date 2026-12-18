const fs = require('fs');
const path = require('path');
const vm = require('vm');

const generalContent = fs.readFileSync(
	path.join(__dirname, '../../js&css/extension/www.youtube.com/general/general.js'),
	'utf8'
);
const featureStart = generalContent.indexOf('extension.features.hideHomeRecommendations = function () {');
const featureEnd = generalContent.indexOf('extension.features.hideHomeRecommendations.observer = null;', featureStart)
	+ 'extension.features.hideHomeRecommendations.observer = null;'.length;
const featureCode = generalContent.slice(featureStart, featureEnd);

function createFeatureContext() {
	let setting = 'hidecontent';
	const elements = [];
	const parent = {
		insertBefore: jest.fn((placeholder) => {
			placeholder.parentNode = parent;
		}),
		replaceChild: jest.fn((element, placeholder) => {
			placeholder.parentNode = null;
			element.parentNode = parent;
		})
	};
	const document = {
		createComment: jest.fn(() => ({ parentNode: null })),
		documentElement: {},
		querySelectorAll: jest.fn(() => elements.splice(0))
	};
	const MutationObserverMock = jest.fn(function (callback) {
		this.observe = jest.fn();
		this.disconnect = jest.fn();
		this.callback = callback;
	});
	const extension = {
		storage: { get: jest.fn(() => setting) },
		features: {}
	};
	const context = {
		extension,
		document,
		location: { pathname: '/' },
		MutationObserver: MutationObserverMock
	};

	vm.runInNewContext(featureCode, context);

	return {
		document,
		elements,
		extension,
		MutationObserverMock,
		parent,
		setPathname: pathname => { context.location.pathname = pathname; },
		setSetting: value => { setting = value; }
	};
}

function makeReloadContent(parent) {
	return {
		parentNode: parent,
		remove: jest.fn(function () { this.parentNode = null; })
	};
}

describe('YouTube Home page without video previews', () => {
	test('removes #reload-content initially and after YouTube replaces it', () => {
		const { document, elements, extension, MutationObserverMock, parent } = createFeatureContext();
		const first = makeReloadContent(parent);
		elements.push(first);

		extension.features.hideHomeRecommendations();

		expect(document.querySelectorAll).toHaveBeenCalledWith('ytd-rich-grid-renderer #reload-content');
		expect(first.remove).toHaveBeenCalledTimes(1);
		expect(MutationObserverMock.mock.instances[0].observe).toHaveBeenCalledWith(
			document.documentElement,
			{ childList: true, subtree: true }
		);

		const replacement = makeReloadContent(parent);
		elements.push(replacement);
		MutationObserverMock.mock.instances[0].callback();

		expect(replacement.remove).toHaveBeenCalledTimes(1);
	});

	test('disconnects and restores the removed elements when disabled or leaving Home', () => {
		const { elements, extension, MutationObserverMock, parent, setPathname, setSetting } = createFeatureContext();
		const first = makeReloadContent(parent);
		elements.push(first);

		extension.features.hideHomeRecommendations();
		setSetting('/');
		extension.features.hideHomeRecommendations();

		expect(MutationObserverMock.mock.instances[0].disconnect).toHaveBeenCalledTimes(1);
		expect(parent.replaceChild).toHaveBeenCalledWith(first, expect.any(Object));

		setSetting('hidecontent');
		const second = makeReloadContent(parent);
		elements.push(second);
		extension.features.hideHomeRecommendations();
		setPathname('/feed/subscriptions');
		extension.features.hideHomeRecommendations();

		expect(MutationObserverMock.mock.instances[1].disconnect).toHaveBeenCalledTimes(1);
		expect(parent.replaceChild).toHaveBeenLastCalledWith(second, expect.any(Object));
	});
});
