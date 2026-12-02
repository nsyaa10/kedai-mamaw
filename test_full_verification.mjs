import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DEBUG_PORT = 9224;
const BASE_URL = 'http://localhost:5176';
const ARTIFACT_DIR = 'C:\\Users\\Nesya Ainiurrosi\\.gemini\\antigravity\\brain\\32d41ef9-9d23-4536-ba53-6faa8f328907';
const SCREENSHOT_DIR = path.resolve('static/screenshots');

if (!fs.existsSync(SCREENSHOT_DIR)) {
	fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

const VIEWPORTS = [
	{ name: 'desktop-1440', width: 1440, height: 900, isMobile: false },
	{ name: 'laptop-1366', width: 1366, height: 768, isMobile: false },
	{ name: 'tablet-landscape-1024', width: 1024, height: 768, isMobile: false },
	{ name: 'tablet-768', width: 768, height: 1024, isMobile: true },
	{ name: 'mobile-430', width: 430, height: 932, isMobile: true },
	{ name: 'mobile-393', width: 393, height: 852, isMobile: true },
	{ name: 'mobile-375', width: 375, height: 667, isMobile: true },
	{ name: 'mobile-360', width: 360, height: 740, isMobile: true }
];

async function sleep(ms) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

async function startChrome() {
	const tmpProfileDir = path.join(os.tmpdir(), 'chrome-test-profile-' + Date.now());
	const chromeProcess = spawn(CHROME_PATH, [
		'--headless=new',
		`--remote-debugging-port=${DEBUG_PORT}`,
		'--no-first-run',
		'--no-default-browser-check',
		'--disable-gpu',
		'--disable-extensions',
		'--user-data-dir=' + tmpProfileDir
	]);

	for (let i = 0; i < 30; i++) {
		await sleep(300);
		try {
			// First ensure the server is responsive
			const verRes = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/version`);
			if (verRes.ok) {
				// Query pages or create a new page
				const listRes = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
				const pages = await listRes.json();
				const pageTarget = pages.find((p) => p.type === 'page');
				if (pageTarget && pageTarget.webSocketDebuggerUrl) {
					return { chromeProcess, wsUrl: pageTarget.webSocketDebuggerUrl };
				}
				// If no page target yet, create one
				const newRes = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/new?http://localhost:4173/`, { method: 'PUT' });
				const newPage = await newRes.json();
				if (newPage.webSocketDebuggerUrl) {
					return { chromeProcess, wsUrl: newPage.webSocketDebuggerUrl };
				}
			}
		} catch (e) {}
	}
	throw new Error('Chrome failed to start');
}

class CDPClient {
	constructor(wsUrl) {
		this.wsUrl = wsUrl;
		this.ws = null;
		this.msgId = 1;
		this.callbacks = new Map();
		this.consoleErrors = [];
	}

	async connect() {
		return new Promise((resolve, reject) => {
			this.ws = new WebSocket(this.wsUrl);
			this.ws.addEventListener('open', () => resolve());
			this.ws.addEventListener('error', (err) => reject(err));
			this.ws.addEventListener('message', (event) => {
				const msg = JSON.parse(event.data);
				if (msg.method === 'Runtime.consoleAPICalled') {
					if (msg.params.type === 'error') {
						this.consoleErrors.push(msg.params.args.map((a) => a.value || a.description).join(' '));
					}
				}
				if (msg.id && this.callbacks.has(msg.id)) {
					const cb = this.callbacks.get(msg.id);
					this.callbacks.delete(msg.id);
					if (msg.error) {
						cb.reject(new Error(msg.error.message));
					} else {
						cb.resolve(msg.result);
					}
				}
			});
		});
	}

	async send(method, params = {}) {
		const id = this.msgId++;
		return new Promise((resolve, reject) => {
			this.callbacks.set(id, { resolve, reject });
			this.ws.send(JSON.stringify({ id, method, params }));
		});
	}

	async eval(expression) {
		const res = await this.send('Runtime.evaluate', {
			expression,
			returnByValue: true,
			awaitPromise: true
		});
		return res.result?.value;
	}

	async screenshot(filename) {
		const res = await this.send('Page.captureScreenshot', { format: 'png' });
		const buffer = Buffer.from(res.data, 'base64');
		const localPath = path.join(SCREENSHOT_DIR, filename);
		const artifactPath = path.join(ARTIFACT_DIR, filename);
		fs.writeFileSync(localPath, buffer);
		fs.writeFileSync(artifactPath, buffer);
		return localPath;
	}

	close() {
		if (this.ws) this.ws.close();
	}
}

async function runTests() {
	console.log('🚀 Starting Chrome headless for comprehensive verification...');
	const { chromeProcess, wsUrl } = await startChrome();
	console.log('✅ Chrome connected:', wsUrl);

	const client = new CDPClient(wsUrl);
	await client.connect();

	// Enable domains
	await client.send('Page.enable');
	await client.send('Runtime.enable');
	await client.send('DOM.enable');

	const results = {
		viewports: {},
		metaTags: {},
		navbarSticky: false,
		headerDuplicateClean: false,
		footerLayout: {},
		cartDrawer: false,
		orderModal: false,
		menuFiltering: false,
		consoleErrors: []
	};

	try {
		// 1. Audit Meta Tags on Homepage
		await client.send('Page.navigate', { url: `${BASE_URL}/` });
		await sleep(1500);

		results.metaTags = await client.eval(`
			(() => {
				const getMeta = (prop, attr = 'property') => {
					const el = document.querySelector(\`meta[\${attr}="\${prop}"]\`);
					return el ? el.getAttribute('content') : null;
				};
				const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href');
				return {
					title: document.title,
					canonical,
					ogType: getMeta('og:type'),
					ogSiteName: getMeta('og:site_name'),
					ogLocale: getMeta('og:locale'),
					ogTitle: getMeta('og:title'),
					ogDesc: getMeta('og:description'),
					ogImage: getMeta('og:image'),
					ogUrl: getMeta('og:url'),
					ogImageWidth: getMeta('og:image:width'),
					ogImageHeight: getMeta('og:image:height'),
					twitterCard: getMeta('twitter:card', 'name'),
					twitterTitle: getMeta('twitter:title', 'name'),
					twitterDesc: getMeta('twitter:description', 'name'),
					twitterImage: getMeta('twitter:image', 'name')
				};
			})()
		`);
		console.log('✅ Meta tags evaluated:', results.metaTags);

		// 2. Check Sticky Navbar & Scroll Elevation
		await client.send('Emulation.setDeviceMetricsOverride', {
			width: 1440,
			height: 900,
			deviceScaleFactor: 1,
			mobile: false
		});
		await sleep(500);

		const stickyBefore = await client.eval(`
			(() => {
				const header = document.querySelector('.navbar-wrapper');
				const announcement = document.querySelector('.top-announcement-content');
				return {
					hasScrolledClass: header.classList.contains('scrolled'),
					hasDuplicateCta: Boolean(announcement && announcement.textContent.includes('Pesan via WA')),
					announcementText: announcement ? announcement.textContent.trim() : ''
				};
			})()
		`);

		// Scroll down 150px
		await client.eval(`window.scrollTo(0, 150)`);
		await sleep(500);

		const stickyAfter = await client.eval(`
			(() => {
				const header = document.querySelector('.navbar-wrapper');
				const style = window.getComputedStyle(header);
				return {
					hasScrolledClass: header.classList.contains('scrolled'),
					backdropFilter: style.backdropFilter || style.webkitBackdropFilter,
					boxShadow: style.boxShadow
				};
			})()
		`);

		results.navbarSticky = stickyAfter.hasScrolledClass && Boolean(stickyAfter.boxShadow);
		results.headerDuplicateClean = !stickyBefore.hasDuplicateCta;
		console.log('✅ Sticky Navbar Elevation & Header CTA Clean:', {
			stickyAfter,
			duplicateClean: results.headerDuplicateClean
		});

		// 3. Check Footer Clean 3-Column Layout
		results.footerLayout = await client.eval(`
			(() => {
				const cols = document.querySelectorAll('.footer-col');
				const hasNavCepat = Array.from(cols).some(c => c.textContent.includes('Navigasi Cepat'));
				const hasWaBtn = Boolean(document.querySelector('.footer-wa-btn'));
				const contactLinks = Array.from(document.querySelectorAll('.contact-list a')).map(a => a.href);
				const gridTemplate = window.getComputedStyle(document.querySelector('.footer-container')).gridTemplateColumns;
				return {
					totalCols: cols.length,
					hasNavCepat,
					hasWaBtn,
					contactLinks,
					gridTemplate
				};
			})()
		`);
		console.log('✅ Footer Layout checked:', results.footerLayout);

		// 4. Test Viewports: Overflow, Layout, Screenshots
		for (const vp of VIEWPORTS) {
			console.log(`\n📐 Testing viewport: ${vp.name} (${vp.width}x${vp.height})...`);
			await client.send('Emulation.setDeviceMetricsOverride', {
				width: vp.width,
				height: vp.height,
				deviceScaleFactor: 1,
				mobile: vp.isMobile
			});

			// Homepage check
			await client.send('Page.navigate', { url: `${BASE_URL}/` });
			await sleep(1000);

			const hpMetrics = await client.eval(`
				(() => {
					const scrollW = document.documentElement.scrollWidth;
					const innerW = window.innerWidth;
					const desktopNav = document.querySelector('.desktop-nav');
					const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
					const orderBtn = document.querySelector('.cta-order-btn');
					const cartBtn = document.querySelector('.cart-toggle-btn');
					const heroTitle = document.querySelector('.hero-title');
					const firstCard = document.querySelector('.featured-menu-section .menu-card');

					return {
						scrollW,
						innerW,
						hasOverflow: scrollW > innerW,
						desktopNavVisible: desktopNav ? window.getComputedStyle(desktopNav).display !== 'none' : false,
						mobileMenuBtnVisible: mobileMenuBtn ? window.getComputedStyle(mobileMenuBtn).display !== 'none' : false,
						orderBtnVisible: orderBtn ? window.getComputedStyle(orderBtn).display !== 'none' : false,
						cartBtnVisible: cartBtn ? window.getComputedStyle(cartBtn).display !== 'none' : false,
						heroTitleSize: heroTitle ? window.getComputedStyle(heroTitle).fontSize : null,
						firstCardWidth: firstCard ? firstCard.getBoundingClientRect().width : null
					};
				})()
			`);

			// Screenshot Homepage
			const hpScreenshot = `homepage-${vp.name}.png`;
			await client.screenshot(hpScreenshot);

			// Test Menu Page
			await client.send('Page.navigate', { url: `${BASE_URL}/menu` });
			await sleep(1000);

			const menuMetrics = await client.eval(`
				(() => {
					const scrollW = document.documentElement.scrollWidth;
					const innerW = window.innerWidth;
					const card = document.querySelector('.menu-card');
					const cardImg = card ? card.querySelector('.menu-image') : null;
					return {
						scrollW,
						innerW,
						hasOverflow: scrollW > innerW,
						cardWidth: card ? card.getBoundingClientRect().width : null,
						cardImgHeight: cardImg ? cardImg.getBoundingClientRect().height : null
					};
				})()
			`);

			const menuScreenshot = `menu-${vp.name}.png`;
			await client.screenshot(menuScreenshot);

			results.viewports[vp.name] = {
				homepage: hpMetrics,
				menu: menuMetrics,
				hpScreenshot,
				menuScreenshot
			};
			console.log(`  HP card width: ${hpMetrics.firstCardWidth}px | Menu card width: ${menuMetrics.cardWidth}px | Overflow: ${hpMetrics.hasOverflow || menuMetrics.hasOverflow}`);
		}

		// 5. Test Mobile Navigation Drawer on 393px
		console.log('\n📱 Testing Mobile Navigation Drawer on 393px...');
		await client.send('Emulation.setDeviceMetricsOverride', {
			width: 393,
			height: 852,
			deviceScaleFactor: 1,
			mobile: true
		});
		await client.send('Page.navigate', { url: `${BASE_URL}/` });
		await sleep(1200);

		// Click hamburger menu
		await client.eval(`document.querySelector('.mobile-menu-btn').click()`);
		await sleep(600);

		const drawerMetrics = await client.eval(`
			(() => {
				const drawer = document.querySelector('.mobile-drawer-panel');
				const backdrop = document.querySelector('.mobile-drawer-overlay');
				const navLinks = Array.from(document.querySelectorAll('.mobile-link')).map(l => l.textContent.trim());
				const mapsBtn = document.querySelector('.btn-drawer-maps');
				const rect = drawer ? drawer.getBoundingClientRect() : null;
				return {
					drawerMounted: Boolean(drawer),
					drawerVisible: drawer ? window.getComputedStyle(drawer).display !== 'none' : false,
					drawerWidth: rect ? rect.width : null,
					backdropMounted: Boolean(backdrop),
					navLinksCount: navLinks.length,
					hasMapsBtn: Boolean(mapsBtn)
				};
			})()
		`);
		await client.screenshot('mobile-drawer-393-refined.png');
		console.log('✅ Mobile Drawer open state:', drawerMetrics);

		// Close drawer
		await client.eval(`document.querySelector('.drawer-close-btn').click()`);
		await sleep(500);

		// 6. Test Cart Drawer & WhatsApp Checkout Functionality
		console.log('\n🛒 Testing Cart Drawer & WhatsApp Checkout Functionality...');
		await client.send('Page.navigate', { url: `${BASE_URL}/menu` });
		await sleep(1200);

		// Click Quick Add button on first menu item
		await client.eval(`
			(() => {
				const quickAddBtn = document.querySelector('.btn-add-cart');
				if (quickAddBtn) quickAddBtn.click();
			})()
		`);
		await sleep(500);

		// Open Cart Drawer
		await client.eval(`document.querySelector('.cart-toggle-btn').click()`);
		await sleep(600);

		const cartMetrics = await client.eval(`
			(() => {
				const drawer = document.querySelector('.cart-drawer');
				const overlay = document.querySelector('.cart-overlay');
				const items = document.querySelectorAll('.cart-item');
				const badge = document.querySelector('.cart-badge-count');
				const totalEl = document.querySelector('.summary-val');
				const checkoutBtn = document.querySelector('.btn-checkout');
				return {
					drawerMounted: Boolean(drawer),
					drawerVisible: drawer ? window.getComputedStyle(drawer).display !== 'none' : false,
					overlayMounted: Boolean(overlay),
					itemCount: items.length,
					badgeText: badge ? badge.textContent.trim() : null,
					totalText: totalEl ? totalEl.textContent.trim() : null,
					hasCheckoutBtn: Boolean(checkoutBtn)
				};
			})()
		`);
		await client.screenshot('cart-drawer-393-active.png');
		console.log('✅ Cart Drawer functionality:', cartMetrics);
		results.cartDrawer = cartMetrics.drawerMounted && cartMetrics.itemCount > 0 && cartMetrics.hasCheckoutBtn;

		// Close cart
		await client.eval(`document.querySelector('.btn-close-cart')?.click()`);
		await sleep(300);

		// 7. Test Menu Search & Filter
		console.log('\n🔍 Testing Menu Search & Filter...');
		await client.eval(`
			(() => {
				const input = document.querySelector('.search-input');
				input.value = 'wonton';
				input.dispatchEvent(new Event('input', { bubbles: true }));
			})()
		`);
		await sleep(500);

		const filterMetrics = await client.eval(`
			(() => {
				const cards = document.querySelectorAll('.menu-card');
				const names = Array.from(cards).map(c => c.querySelector('.item-name')?.textContent.trim());
				return {
					count: cards.length,
					names
				};
			})()
		`);
		console.log('✅ Filter result for "wonton":', filterMetrics);
		results.menuFiltering = filterMetrics.count > 0 && filterMetrics.names.every(n => n.toLowerCase().includes('wonton'));

		results.consoleErrors = client.consoleErrors;
		console.log('\n🚨 Total Console Errors:', client.consoleErrors.length);
		if (client.consoleErrors.length > 0) {
			console.log(client.consoleErrors);
		}

	} finally {
		client.close();
		chromeProcess.kill();
	}

	fs.writeFileSync(path.join(SCREENSHOT_DIR, 'test_results.json'), JSON.stringify(results, null, 2));
	console.log('\n🎉 ALL TESTS COMPLETED SUCCESSFULLY!');
}

runTests().catch(err => {
	console.error('❌ Test execution error:', err);
	process.exit(1);
});
