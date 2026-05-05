import puppeteer from 'puppeteer';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(__dirname, 'template_carrossel.html');
const outDir  = path.join(__dirname, 'slides exportados');

const browser = await puppeteer.launch({ headless: 'new' });
const page    = await browser.newPage();

// deviceScaleFactor 2 → captura a 1080×1350px (o dobro dos 540×675 do template)
await page.setViewport({ width: 1400, height: 900, deviceScaleFactor: 2 });
await page.goto('file:///' + htmlPath.replaceAll('\\', '/'), { waitUntil: 'networkidle0' });

// aguarda fontes do Google Fonts carregarem
await page.evaluateHandle('document.fonts.ready');

const slides = await page.$$('.slide');

for (let i = 0; i < slides.length; i++) {
  const num    = String(i + 1).padStart(2, '0');
  const outFile = path.join(outDir, `slide_${num}.png`);
  await slides[i].screenshot({ path: outFile });
  console.log(`✓ slide_${num}.png`);
}

await browser.close();
console.log(`\n${slides.length} slides exportados em: ${outDir}`);
