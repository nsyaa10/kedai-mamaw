import { spawnSync } from 'child_process';
import path from 'path';
import fs from 'fs';

const chromeExe = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outputDir = path.resolve('static/screenshots');
if (!fs.existsSync(outputDir)) {
	fs.mkdirSync(outputDir, { recursive: true });
}

const targets = [
	{ name: 'homepage-desktop', url: 'http://localhost:4173/', width: 1440, height: 900 },
	{ name: 'homepage-mobile', url: 'http://localhost:4173/', width: 390, height: 844 },
	{ name: 'homepage-mobile-360', url: 'http://localhost:4173/', width: 360, height: 780 },
	{ name: 'homepage-tablet', url: 'http://localhost:4173/', width: 768, height: 1024 },
	{ name: 'menu-desktop', url: 'http://localhost:4173/menu', width: 1440, height: 900 },
	{ name: 'menu-mobile', url: 'http://localhost:4173/menu', width: 390, height: 844 }
];

console.log('Capturing screenshots with detached stdio...');
for (const t of targets) {
	const outPath = path.join(outputDir, `${t.name}.png`);
	const args = [
		'--headless=new',
		'--disable-gpu',
		`--window-size=${t.width},${t.height}`,
		`--screenshot=${outPath}`,
		t.url
	];
	
	const res = spawnSync(chromeExe, args, { stdio: 'ignore', timeout: 8000 });
	const exists = fs.existsSync(outPath);
	const size = exists ? fs.statSync(outPath).size : 0;
	console.log(`- ${t.name} (${t.width}x${t.height}): ${exists ? size + ' bytes' : 'FAILED'}`);
}
console.log('Capture loop completed.');
