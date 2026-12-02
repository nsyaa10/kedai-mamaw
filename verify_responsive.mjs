import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DEBUG_PORT = 9300 + Math.floor(Math.random() * 500);
const BASE_URL = 'http://localhost:5176';
const ARTIFACT_DIR = 'C:\\Users\\Nesya Ainiurrosi\\.gemini\\antigravity\\brain\\32d41ef9-9d23-4536-ba53-6faa8f328907';

const VIEWPORTS = [
	{ name: 'desktop-1440', width: 1440, height: 900, isMobile: false },
	{ name: 'laptop-1366', width: 1366, height: 768, isMobile: false },
	{ name: 'tablet-768', width: 768, height: 1024, isMobile: true },
	{ name: 'mobile-393', width: 393, height: 852, isMobile: true },
	{ name: 'mobile-360', width: 360, height: 740, isMobile: true }
];

async function sleep(ms) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
	const tmpProfileDir = path.join(os.tmpdir(), 'chrome-resp-' + Date.now());
	const chromeProcess = spawn(CHROME_PATH, [
		'--headless=new',
		`--remote-debugging-port=${DEBUG_PORT}`,
		'--no-first-run',
		'--no-default-browser-check',
		'--disable-gpu',
		'--disable-extensions',
		'--user-data-dir=' + tmpProfileDir
	]);

	chromeProcess.stderr.on('data', (d) => console.error('CHROME STDERR:', d.toString()));
	chromeProcess.on('error', (err) => console.error('CHROME PROCESS ERROR:', err));
	chromeProcess.on('exit', (code) => console.log('CHROME EXITED WITH:', code));
	let wsUrl = null;
	for (let i = 0; i < 30; i++) {
		await sleep(300);
		try {
			const listRes = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
			const pages = await listRes.json();
			const page = pages.find((p) => p.type === 'page');
			if (page && page.webSocketDebuggerUrl) {
				wsUrl = page.webSocketDebuggerUrl;
				break;
			}
			const newRes = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/new?http://localhost:5176/`, { method: 'PUT' });
			const newPage = await newRes.json();
			if (newPage && newPage.webSocketDebuggerUrl) {
				wsUrl = newPage.webSocketDebuggerUrl;
				break;
			}
		} catch (e) {}
	}

	if (!wsUrl) {
		console.error('Failed to connect to Chrome debug port');
		chromeProcess.kill();
		process.exit(1);
	}

	const ws = new WebSocket(wsUrl);
	let msgId = 1;
	const pending = new Map();

	ws.onmessage = (event) => {
		const msg = JSON.parse(event.data);
		if (msg.id && pending.has(msg.id)) {
			const { resolve, reject } = pending.get(msg.id);
			pending.delete(msg.id);
			if (msg.error) reject(msg.error);
			else resolve(msg.result);
		}
	};

	function send(method, params = {}) {
		return new Promise((resolve, reject) => {
			const id = msgId++;
			const timeout = setTimeout(() => {
				if (pending.has(id)) {
					pending.delete(id);
					reject(new Error(`Timeout on ${method}`));
				}
			}, 10000);
			pending.set(id, {
				resolve: (val) => {
					clearTimeout(timeout);
					resolve(val);
				},
				reject: (err) => {
					clearTimeout(timeout);
					reject(err);
				}
			});
			ws.send(JSON.stringify({ id, method, params }));
		});
	}

	await new Promise((resolve) => {
		if (ws.readyState === WebSocket.OPEN) resolve();
		else ws.onopen = resolve;
	});

	await send('Page.enable');
	await send('Network.enable');

	const summary = [];

	for (const vp of VIEWPORTS) {
		console.log(`Checking ${vp.name} (${vp.width}x${vp.height})...`);
		await send('Emulation.setDeviceMetricsOverride', {
			width: vp.width,
			height: vp.height,
			deviceScaleFactor: 1,
			mobile: vp.isMobile
		});

		// Check Homepage
		await send('Page.navigate', { url: `${BASE_URL}/` });
		await sleep(1500);

		const hpEval = await send('Runtime.evaluate', {
			expression: `(() => {
				const scrollW = document.documentElement.scrollWidth;
				const innerW = window.innerWidth;
				const heroPill = document.querySelector('.hero-pill');
				const heroTitle = document.querySelector('.hero-title');
				const foodFrame = document.querySelector('.food-card-frame');
				return {
					scrollW,
					innerW,
					hasOverflow: scrollW > innerW,
					pillLeft: heroPill ? Math.round(heroPill.getBoundingClientRect().left) : null,
					titleLeft: heroTitle ? Math.round(heroTitle.getBoundingClientRect().left) : null,
					foodRight: foodFrame ? Math.round(foodFrame.getBoundingClientRect().right) : null
				};
			})()`,
			returnByValue: true
		});

		const hpShot = await send('Page.captureScreenshot', { format: 'png' });
		const hpFilename = `responsive-homepage-${vp.name}.png`;
		fs.writeFileSync(path.join(ARTIFACT_DIR, hpFilename), Buffer.from(hpShot.data, 'base64'));

		// Check Menu Page
		await send('Page.navigate', { url: `${BASE_URL}/menu` });
		await sleep(1200);

		const menuEval = await send('Runtime.evaluate', {
			expression: `(() => {
				const scrollW = document.documentElement.scrollWidth;
				const innerW = window.innerWidth;
				return {
					scrollW,
					innerW,
					hasOverflow: scrollW > innerW
				};
			})()`,
			returnByValue: true
		});

		const menuShot = await send('Page.captureScreenshot', { format: 'png' });
		const menuFilename = `responsive-menu-${vp.name}.png`;
		fs.writeFileSync(path.join(ARTIFACT_DIR, menuFilename), Buffer.from(menuShot.data, 'base64'));

		summary.push({
			viewport: vp.name,
			width: vp.width,
			homepageOverflow: hpEval.result.value.hasOverflow,
			menuOverflow: menuEval.result.value.hasOverflow,
			pillLeft: hpEval.result.value.pillLeft,
			titleLeft: hpEval.result.value.titleLeft,
			foodRight: hpEval.result.value.foodRight,
			hpScreenshot: hpFilename,
			menuScreenshot: menuFilename
		});
	}

	console.log('\n=== RESPONSIVE AUDIT RESULTS ===');
	console.table(summary);

	ws.close();
	chromeProcess.kill();
	console.log('\nDone!');
}

main().catch((err) => {
	console.error('Error:', err);
	process.exit(1);
});
