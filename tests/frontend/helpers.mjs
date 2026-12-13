import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

export function loadPlaywright() {
  try {
    return require('playwright');
  } catch {
    return require('C:/Users/vigne/node_modules/playwright');
  }
}

export const BASE_URL = process.env.QA_BASE_URL || 'http://localhost:5173/';
export const SCREENSHOT_DIR = path.resolve('tests/reports/screenshots');
export const DATA_DIR = path.resolve('tests/reports/data');

export function ensureDirs() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function saveJson(filename, data) {
  ensureDirs();
  fs.writeFileSync(path.join(DATA_DIR, filename), JSON.stringify(data, null, 2), 'utf-8');
}

export function screenshotPath(filename) {
  ensureDirs();
  return path.join(SCREENSHOT_DIR, filename);
}

export async function launchChromium(options = {}) {
  const pw = loadPlaywright();
  const headed = process.env.QA_HEADED === '1' || process.env.HEADED === '1';
  return pw.chromium.launch({
    headless: !headed,
    args: ['--use-gl=angle', '--use-angle=swiftshader'],
    ...options,
  });
}

export async function scrollThroughPage(page, step = 450, pauseMs = 120) {
  const totalHeight = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= totalHeight; y += step) {
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(pauseMs);
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(350);
}
