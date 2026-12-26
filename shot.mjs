import { chromium } from '/home/hatch/workspace/tools/playwright/node_modules/playwright/index.mjs';
import { mkdirSync } from 'fs';
const url = 'file:///home/hatch/workspace/your_files/smooth-blood/web/index.html';
const out = '/home/hatch/workspace/your_files/smooth-blood/shots';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) });
page.on('pageerror', e => errors.push(String(e)));
await page.goto(url);
await page.waitForTimeout(900);
console.log('payload badge:', await page.textContent('#payload'));
console.log('windows:', await page.locator('.win').count());
await page.screenshot({ path: out + '/1-desktop.png' });
await page.click('#startBtn'); await page.waitForTimeout(500);
await page.fill('#q', 'term'); await page.waitForTimeout(300);
console.log('search term first:', await page.locator('#pinned .gapp span').first().textContent());
await page.screenshot({ path: out + '/2-start-search.png' });
await page.keyboard.press('Escape');
await page.click('#clock'); await page.waitForTimeout(500);
console.log('wasm size label:', await page.textContent('#wasmSize'),
            'total:', await page.textContent('#totalSize'),
            'fps:', await page.textContent('#fps'));
await page.screenshot({ path: out + '/3-home-panel.png' });
await page.keyboard.press('Escape');
await page.click('#swBtn'); await page.waitForTimeout(500);
console.log('switcher cards:', await page.locator('.swcard').count(),
            'selected:', await page.locator('.swcard.sel b').textContent());
await page.screenshot({ path: out + '/4-switcher.png' });
await page.keyboard.press('Escape');
await page.click('#tileBtn'); await page.waitForTimeout(600);
await page.screenshot({ path: out + '/5-tiled.png' });
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mob.goto(url); await mob.waitForTimeout(900);
await mob.screenshot({ path: out + '/6-mobile.png' });
console.log('console errors:', errors.length ? errors : 'none');
await browser.close();
