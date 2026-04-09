// ═══════════════════════════════════════════════════════════════
// CLICK WORKER — ANTI-DETECTION GRADE (ALL UNITS)
// 5-Layer anti-detection: Network + Browser + Behavioral +
//   Traffic Quality (referrer chain) + Smart Session Rotation
// ═══════════════════════════════════════════════════════════════

import * as dotenv from 'dotenv';
import * as path from 'path';
import * as http from 'http';
import * as net from 'net';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../.env') });

import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';
import * as os from 'os';
import * as fs from 'fs';
import { generateFingerprint, applyFingerprint } from '../utils/fingerprint';
import { getUAWithHeaders, getRandomAcceptLanguage } from '../utils/userAgents';
import { proxyRotator } from '../utils/proxyRotator';
import { applyStealthScript, CHROME_HEADERS } from '../utils/stealthScript';
import { dwellHuman, humanMouseMove, thinkPause } from '../utils/humanBehavior';

puppeteer.use(StealthPlugin());

// ── Config ─────────────────────────────────────────────────────
const WORKER_ID            = process.env.WORKER_ID!;
const TARGET_URL           = process.env.TARGET_URL!;  // e.g. http://localhost:3001/ads/1
const USE_PROXY            = process.env.USE_PROXY === 'true';
const HEADLESS             = process.env.HEADLESS !== 'false';
const PROXY_LIST_STR       = process.env.PROXY_LIST || '';
const SUPABASE_URL         = process.env.SUPABASE_URL!;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY!;
const DWELL_TIME_MS        = parseInt(process.env.DWELL_TIME_MS  || '5000');
const SESSION_ROTATE_EVERY = parseInt(process.env.SESSION_ROTATE_EVERY || '3'); // rotate every 3 clicks (more natural)
const BIND_IP              = process.env.BIND_IP || '';

if (!WORKER_ID || !TARGET_URL) { console.error('[WORKER] Missing WORKER_ID/TARGET_URL'); process.exit(1); }
if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) { console.error('[WORKER] Missing Supabase creds'); process.exit(1); }

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
if (PROXY_LIST_STR) proxyRotator.loadProxies(PROXY_LIST_STR.split(',').filter(Boolean));

// Derive unit ID and REF URL from TARGET_URL
const unitMatch = TARGET_URL.match(/\/ads\/(\d+)$/);
const UNIT_ID   = unitMatch?.[1] || '1';
const REF_URL   = TARGET_URL.replace(`/ads/${UNIT_ID}`, `/ads/ref/${UNIT_ID}`);

// ── State ──────────────────────────────────────────────────────
let browser: any = null;
let page:    any = null;
let isRunning    = true;
let clickCount   = 0;
let sessionCount = 0;
let currentProxy: string | null = null;
let currentUA    = getUAWithHeaders();
let fp           = generateFingerprint();
const sessionId  = uuidv4();
const userDataBase = path.join(os.tmpdir(), `cpa-${WORKER_ID.slice(0, 8)}`);

// ── DB safe wrapper ────────────────────────────────────────────
async function dbRun(fn: () => Promise<any>): Promise<any> {
  try { return await fn(); } catch { return null; }
}

// ── Log ────────────────────────────────────────────────────────
async function log(msg: string, level: 'info'|'warn'|'error'|'debug' = 'info'): Promise<void> {
  const ts = new Date().toLocaleTimeString('id-ID');
  console.log(`[${ts}][${level.toUpperCase()}][W:${WORKER_ID.slice(0,8)}] ${msg}`);
  await dbRun(() => supabase.from('system_logs').insert({
    level, worker_id: WORKER_ID,
    message: msg.substring(0, 500),
    metadata: { pid: process.pid, session: sessionId, click: clickCount, unit: UNIT_ID },
  }));
}

// ── Delay utility ──────────────────────────────────────────────
const delay = (min: number, max: number) =>
  new Promise<void>(r => setTimeout(r, min + Math.random() * (max - min)));

// ── Get public IP ──────────────────────────────────────────────
async function getPublicIP(): Promise<string> {
  return new Promise(resolve => {
    const opts: http.RequestOptions = { hostname: 'api.ipify.org', path: '/?format=json', timeout: 4000 };
    if (BIND_IP) opts.localAddress = BIND_IP;
    const req = http.request(opts, res => {
      let d = ''; res.on('data', c => d += c);
      res.on('end', () => { try { resolve(JSON.parse(d).ip); } catch { resolve('unknown'); } });
    });
    req.on('error', () => resolve('unknown'));
    req.on('timeout', () => { req.destroy(); resolve('unknown'); });
    req.end();
  });
}

// ── Chrome finder ──────────────────────────────────────────────
function findChrome(): string | undefined {
  const candidates = [
    process.env.CHROME_EXECUTABLE_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    `C:\\Users\\${os.userInfo().username}\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe`,
    '/usr/bin/google-chrome', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ];
  for (const p of candidates) if (p && fs.existsSync(p)) return p;
  return undefined;
}

// ── Launch browser ─────────────────────────────────────────────
async function launchBrowser(proxyToUse: string | null = null): Promise<void> {
  if (browser) { try { await browser.close(); } catch {} browser = null; page = null; }

  const userDataDir = `${userDataBase}-s${sessionCount}`;
  try { if (fs.existsSync(userDataDir)) fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  fs.mkdirSync(userDataDir, { recursive: true });

  fp           = generateFingerprint();
  currentUA    = getUAWithHeaders();
  currentProxy = proxyToUse;

  const args = [
    '--no-sandbox', '--disable-setuid-sandbox',
    '--disable-dev-shm-usage', '--no-zygote', '--disable-gpu',
    '--disable-blink-features=AutomationControlled',
    '--exclude-switches=enable-automation',
    '--disable-extensions-ui',
    '--allow-running-insecure-content', '--disable-web-security',
    '--ignore-certificate-errors', '--ignore-ssl-errors',
    '--no-first-run', '--no-default-browser-check',
    '--disable-translate', '--disable-notifications',
    '--disable-popup-blocking', '--disable-infobars',
    '--password-store=basic', '--use-mock-keychain',
    '--lang=id-ID',
    `--window-size=${fp.viewport.width},${fp.viewport.height}`,
  ];
  if (proxyToUse) args.push(`--proxy-server=${proxyToUse}`);

  const opts: any = {
    headless: HEADLESS, userDataDir, args,
    ignoreHTTPSErrors: true, defaultViewport: null,
  };
  const chromePath = findChrome();
  if (chromePath) opts.executablePath = chromePath;

  browser = await puppeteer.launch(opts);
  const pages = await browser.pages();
  page = pages[0] || await browser.newPage();

  // Apply stealth BEFORE any navigation
  await applyStealthScript(page);
  await applyFingerprint(page, fp);
  await page.setViewport({ width: fp.viewport.width, height: fp.viewport.height, deviceScaleFactor: 1 });
  await page.setUserAgent(currentUA.ua);
  await page.setExtraHTTPHeaders({
    ...CHROME_HEADERS,
    'Accept-Language': getRandomAcceptLanguage(),
    'Sec-Ch-Ua': currentUA.secChUa,
    'Sec-Ch-Ua-Full-Version': currentUA.secChUaFullVersion,
  });

  await log(`🌐 Session #${sessionCount} | Chrome ${currentUA.ua.match(/Chrome\/([\d.]+)/)?.[1]} | ${proxyToUse || 'direct IP'} | viewport:${fp.viewport.width}x${fp.viewport.height}`);
}

// ═══════════════════════════════════════════════════════════════
// ANTI-DETECTION CORE
// ═══════════════════════════════════════════════════════════════

// ── Step A: Referrer Chain Navigation ──────────────────────────
// Navigate to /ref page first, THEN click the link to target
// This gives browser a real Referer header on ad page load
async function navigateViaReferer(): Promise<void> {
  try {
    await log(`🔗 Referrer chain: ${REF_URL} → ${TARGET_URL}`, 'debug');

    // 1. Load the "search results" page
    await page.goto(REF_URL, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await delay(1200, 2500); // simulate reading search results

    // Move mouse around like scanning results
    let mx = 300 + Math.random() * 400;
    let my = 200 + Math.random() * 200;
    await humanMouseMove(page, mx, my, mx + (Math.random()-0.5)*200, my + 100 + Math.random()*150);
    await delay(800, 1600);

    // 2. Click the target result link (this sets Referer = REF_URL)
    const clicked = await page.evaluate(() => {
      const el = document.getElementById('target-result');
      if (el) { el.click(); return true; }
      const links = document.querySelectorAll('a[href]');
      if (links.length > 0) { (links[0] as HTMLElement).click(); return true; }
      return false;
    });

    if (clicked) {
      await page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
      await log(`✅ Referrer chain complete → now on ad page`, 'debug');
    } else {
      // Fallback: direct navigate
      await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    }
  } catch {
    // Fallback
    await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {});
  }
}

// ── Step B: Wait for Ad to Actually Render ─────────────────────
// Don't click immediately — wait for ad scripts to execute
async function waitForAdRender(timeoutMs = 8000): Promise<boolean> {
  const start = Date.now();
  const adSelectors = [
    // Unit 1 (profitablecpmratenetwork banner)
    'iframe[src*="profitablecpmratenetwork"]',
    'a[href*="profitablecpmratenetwork"]',
    'img[src*="profitablecpmratenetwork"]',
    'div[class*="adnet"]', 'div[id*="adnet"]',
    // Unit 2 (push link)
    '#cpa-offer-1', '#cpa-offer-2', '#cpa-link-2',
    // Unit 3 (invoke banner)
    'iframe[src*="invoke"]',
    `div[id*="container-f15f24c92d7542d43782e6df9c4ca4ea"]`,
    // Generic ad signals
    'iframe[src*="ad"]', 'ins.adsbygoogle',
    '.ad-slot iframe', '#ad-zone-primary iframe',
    '#ad-zone-primary a[href*="http"]',
  ];

  while (Date.now() - start < timeoutMs) {
    for (const sel of adSelectors) {
      try {
        const el = await page.$(sel);
        if (el) {
          const vis = await el.isIntersectingViewport().catch(() => false);
          if (vis) { await log(`📢 Ad rendered: ${sel}`, 'debug'); return true; }
        }
      } catch {}
    }
    await delay(400, 600);
  }
  return false; // no ad found, continue with fallback
}

// ── Step C: Simulate natural article reading ───────────────────
// Scroll slowly through the article, pause at h2/blockquote
async function readArticle(readingMs: number): Promise<void> {
  const steps = Math.floor(readingMs / 2000);
  const stepMs = readingMs / steps;

  for (let i = 0; i <= steps; i++) {
    if (!isRunning) break;
    const progress = i / steps;

    try {
      // Scroll proportionally down the page
      await page.evaluate((pct: number) => {
        const total = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo({ top: Math.floor(total * pct * 1.1), behavior: 'smooth' });
      }, Math.min(0.9, progress));
    } catch {}

    // Occasionally move mouse (like reading)
    if (Math.random() < 0.3) {
      try {
        const x = 200 + Math.random() * 700;
        const y = 200 + Math.random() * 400;
        await page.mouse.move(x, y, { steps: 5 });
      } catch {}
    }

    await delay(stepMs * 0.7, stepMs * 1.3);
  }
}

// ── Ad selectors (all units) ───────────────────────────────────
const AD_SELECTORS = [
  // Unit 1 — banner script output
  'iframe[src*="profitablecpmratenetwork"]',
  'a[href*="profitablecpmratenetwork"]',
  'img[src*="profitablecpmratenetwork"]',
  '#ad-zone-primary iframe', '#ad-zone-primary a',
  '#ad-zone-mid iframe', '#ad-zone-mid a',
  '#ad-zone-bottom iframe', '#ad-zone-bottom a',
  '#ad-zone-sidebar iframe', '#ad-zone-sidebar a',
  // Unit 2 — push links
  '#cpa-offer-1', '#cpa-offer-2', '#cpa-offer-3',
  '#cpa-link-2', '.cpa-link',
  // Unit 3 — invoke banner output
  `#container-f15f24c92d7542d43782e6df9c4ca4ea iframe`,
  `#container-f15f24c92d7542d43782e6df9c4ca4ea-1 iframe`,
  `#container-f15f24c92d7542d43782e6df9c4ca4ea-2 iframe`,
  `#container-f15f24c92d7542d43782e6df9c4ca4ea a`,
  // Generic
  '.ad-slot iframe', '.ad-slot a[href^="http"]',
  'iframe[src*="ad"]', 'a[target="_blank"][href*="http"]',
];

// ── ONE COMPLETE CYCLE ─────────────────────────────────────────
async function oneClickCycle(): Promise<void> {
  const t0 = Date.now();
  const jobId = uuidv4();

  await dbRun(() => supabase.from('jobs').insert({
    id: jobId, target_url: TARGET_URL, worker_id: WORKER_ID,
    status: 'processing', started_at: new Date().toISOString(),
  }));

  try {
    if (!page || page.isClosed()) await launchBrowser(USE_PROXY ? proxyRotator.getNext() : null);

    // ── A: Navigate via referrer chain ────────────────────────
    await navigateViaReferer();

    // ── B: Simulate initial reading behavior ──────────────────
    await delay(1500, 3000); // page load perception

    // Slight scroll to trigger lazy-load ads
    try { await page.evaluate(() => window.scrollBy({ top: 200, behavior: 'smooth' })); } catch {}
    await delay(600, 1200);

    // ── C: Wait for ad to render (impression counted here) ────
    const adRendered = await waitForAdRender(8000);
    await log(`📊 Ad render: ${adRendered ? '✅ detected' : '⚠️ not found (will fallback)'}`);

    // ── D: Read article naturally (human scroll/time) ─────────
    const readTime = 3000 + Math.random() * 3000; // 3-6s "reading" before click
    await readArticle(readTime);

    // ── E: Click the ad ───────────────────────────────────────
    let clicked = false;
    let destPage: any = null;

    // Listen for new tab
    const newTabPromise = new Promise<any>(resolve => {
      const t = setTimeout(() => resolve(null), 8000);
      browser.once('targetcreated', async (target: any) => {
        clearTimeout(t);
        try { resolve(await target.page()); } catch { resolve(null); }
      });
    });

    for (const sel of AD_SELECTORS) {
      try {
        const els = await page.$$(sel);
        for (const el of els) {
          let vis = false;
          try { vis = await el.isIntersectingViewport(); } catch {}
          if (vis) {
            // Scroll element into perfect view
            try { await el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch {}
            await delay(300, 600);
            // Move mouse toward element first
            const box = await el.boundingBox().catch(() => null);
            if (box) await humanMouseMove(page, fp.viewport.width/2, fp.viewport.height/2, box.x + box.width/2, box.y + box.height/2);
            await delay(200, 400);
            // Click
            await el.click({ delay: 30 + Math.floor(Math.random() * 60) });
            clicked = true;
            await log(`🖱️ Clicked Unit${UNIT_ID} ad: ${sel}`);
            break;
          }
        }
        if (clicked) break;
      } catch {}
    }

    // Fallback: click any visible external link on the page
    if (!clicked) {
      try {
        const did = await page.evaluate(() => {
          const links = Array.from(document.querySelectorAll('a[href]'))
            .filter((l: any) => {
              const r = l.getBoundingClientRect();
              const href = l.href || '';
              return r.width > 0 && r.height > 0 && href.startsWith('http') && !href.includes('localhost');
            }) as HTMLElement[];
          if (links.length) { links[Math.floor(Math.random() * Math.min(4, links.length))].click(); return true; }
          return false;
        });
        if (did) { clicked = true; await log(`🖱️ Fallback: external link clicked`); }
      } catch {}
    }

    // ── F: Dwell on destination for 5s with human behavior ────
    destPage = await newTabPromise;
    const targetPage = destPage || page;

    let destUrl = '', destTitle = '';
    try { destUrl   = await targetPage.url(); } catch {}
    try { destTitle = await targetPage.title(); } catch {}

    // Apply stealth to destination too
    if (destPage) { try { await applyStealthScript(destPage); } catch {} }

    await log(`⏳ Viewing ${DWELL_TIME_MS/1000}s: "${destTitle.slice(0, 50)}" [${destUrl.slice(0, 70)}]`);
    await dwellHuman(targetPage, DWELL_TIME_MS);

    if (destPage && destPage !== page) {
      try { await destPage.close(); } catch {}
    }

    // ── G: Record success ──────────────────────────────────────
    const responseTime = Date.now() - t0;
    clickCount++;

    await dbRun(() => supabase.from('click_logs').insert({
      job_id: jobId, worker_id: WORKER_ID, status: 'success',
      response_time_ms: responseTime,
      page_title: destTitle.slice(0, 200),
      ip_used: currentProxy || BIND_IP || 'direct',
    }));
    await dbRun(() => supabase.from('jobs').update({ status: 'completed', completed_at: new Date().toISOString() }).eq('id', jobId));
    await dbRun(() => supabase.rpc('increment_worker_clicks', { p_worker_id: WORKER_ID, p_success: true, p_response_ms: responseTime }));

    await log(`✅ Cycle #${clickCount} DONE [${Math.round(responseTime/1000)}s] unit=${UNIT_ID} ad=${clicked ? 'HIT' : 'FALLBACK'}`);

    // ── H: Smart session rotation (every 3 clicks, not every 1) ──
    // Real users visit 2-5 pages before their "session" changes
    if (clickCount % SESSION_ROTATE_EVERY === 0) {
      sessionCount++;
      const nextProxy = USE_PROXY ? proxyRotator.getNext() : null;
      await log(`🔄 Smart rotate → Session #${sessionCount} [after ${SESSION_ROTATE_EVERY} clicks] proxy: ${nextProxy||'direct'}`);
      await launchBrowser(nextProxy);
    }

  } catch (err: any) {
    const responseTime = Date.now() - t0;
    const errMsg = (err.message||'Unknown').slice(0, 400);

    await dbRun(() => supabase.from('click_logs').insert({ job_id: jobId, worker_id: WORKER_ID, status: 'failed', response_time_ms: responseTime, error_message: errMsg }));
    await dbRun(() => supabase.from('jobs').update({ status: 'failed' }).eq('id', jobId));
    await dbRun(() => supabase.rpc('increment_worker_clicks', { p_worker_id: WORKER_ID, p_success: false, p_response_ms: responseTime }));

    await log(`❌ FAILED: ${errMsg}`, 'error');
    if (currentProxy) proxyRotator.markFailed(currentProxy);

    if (['net::', 'Protocol error', 'Target closed', 'Session closed', 'detached', 'crash'].some(k => errMsg.includes(k))) {
      sessionCount++;
      await log(`🔄 Emergency restart → session #${sessionCount}`, 'warn');
      try { await launchBrowser(USE_PROXY ? proxyRotator.getNext() : null); } catch {}
    }
  }
}

// ── Screenshot IPC ─────────────────────────────────────────────
async function takeScreenshot(): Promise<string | null> {
  try {
    if (page && !page.isClosed()) return ((await page.screenshot({ type: 'jpeg', quality: 65 })) as Buffer).toString('base64');
  } catch {}
  return null;
}
process.on('message', async (msg: any) => {
  if (msg?.type === 'screenshot') process.send?.({ type: 'screenshot', data: await takeScreenshot() });
  if (msg?.type === 'ping')       process.send?.({ type: 'pong', pid: process.pid, clicks: clickCount, session: sessionCount, unit: UNIT_ID });
});

// ── Heartbeat ──────────────────────────────────────────────────
let heartbeatTimer: ReturnType<typeof setInterval> | null = null;

// ── Graceful stop ──────────────────────────────────────────────
async function stop(): Promise<void> {
  if (!isRunning) return;
  isRunning = false;
  await log('⛔ STOP received');
  if (heartbeatTimer) clearInterval(heartbeatTimer);
  setTimeout(async () => {
    try { if (browser) await browser.close(); } catch {}
    await dbRun(() => supabase.from('workers').update({ status: 'stopped', pid: null }).eq('id', WORKER_ID));
    process.exit(0);
  }, 1500);
}
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
process.on('uncaughtException', async err => { try { await log(`Uncaught: ${err.message}`, 'error'); } catch {} await stop(); });
process.on('unhandledRejection', async (r: any) => { try { await log(`Unhandled: ${r?.message||r}`, 'error'); } catch {} });

// ── MAIN ───────────────────────────────────────────────────────
async function main(): Promise<void> {
  const publicIP = await getPublicIP();
  const ipOk = !BIND_IP || publicIP === BIND_IP;

  await log(`🚀 PID:${process.pid} | Unit:${UNIT_ID} | IP:${publicIP}${ipOk ? ' ✅' : ` ≠ ${BIND_IP} ⚠️`} | Dwell:${DWELL_TIME_MS/1000}s | Rotate:every ${SESSION_ROTATE_EVERY} clicks`);
  await log(`🔗 Referer chain: ${REF_URL} → ${TARGET_URL}`);

  await dbRun(() => supabase.from('workers').update({ status: 'running', pid: process.pid, last_heartbeat: new Date().toISOString() }).eq('id', WORKER_ID));

  heartbeatTimer = setInterval(() => {
    dbRun(() => supabase.from('workers').update({ last_heartbeat: new Date().toISOString() }).eq('id', WORKER_ID));
  }, 10000);

  await launchBrowser(USE_PROXY ? proxyRotator.getNext() : null);

  await log(`🔁 Continuous loop: [ref load → article read → ad click → ${DWELL_TIME_MS/1000}s dwell → rotate every ${SESSION_ROTATE_EVERY}]`);

  while (isRunning) {
    await oneClickCycle();
    if (isRunning) {
      // NATURAL gap: 1-4 seconds between cycles (not fixed)
      const gap = 1000 + Math.random() * 3000;
      await delay(gap, gap);
    }
  }
  await log('🛑 Worker loop ended');
}

main().catch(async err => {
  console.error('[WORKER] Fatal:', err.message);
  await dbRun(() => supabase.from('workers').update({ status: 'error', pid: null }).eq('id', WORKER_ID));
  process.exit(1);
});
