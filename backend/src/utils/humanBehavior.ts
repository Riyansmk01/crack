// ═══════════════════════════════════════════════════════════════
// HUMAN BEHAVIOR — Realistic human interaction simulation
// Bezier curves, natural timing, scroll momentum, reading pauses
// ═══════════════════════════════════════════════════════════════

// ── Bezier curve mouse movement ────────────────────────────────
function cubicBezier(t: number, p0: number, p1: number, p2: number, p3: number): number {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

export async function humanMouseMove(
  page: any,
  fromX: number, fromY: number,
  toX: number, toY: number
): Promise<void> {
  const steps = 20 + Math.floor(Math.random() * 30);

  // Control points for natural curve (slightly off the straight line)
  const cp1x = fromX + (toX - fromX) * 0.25 + (Math.random() - 0.5) * 150;
  const cp1y = fromY + (toY - fromY) * 0.25 + (Math.random() - 0.5) * 100;
  const cp2x = fromX + (toX - fromX) * 0.75 + (Math.random() - 0.5) * 150;
  const cp2y = fromY + (toY - fromY) * 0.75 + (Math.random() - 0.5) * 100;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = cubicBezier(t, fromX, cp1x, cp2x, toX);
    const y = cubicBezier(t, fromY, cp1y, cp2y, toY);

    // Slight random jitter like real hand tremor
    const jitterX = (Math.random() - 0.5) * 2;
    const jitterY = (Math.random() - 0.5) * 2;

    try {
      await page.mouse.move(x + jitterX, y + jitterY);
    } catch {}

    // Variable speed — slower in middle, faster at start/end
    const speed = Math.abs(Math.sin(t * Math.PI)) * 8 + 2;
    await new Promise(r => setTimeout(r, speed));
  }
}

// ── Natural scroll with momentum/easing ───────────────────────
export async function humanScroll(
  page: any,
  direction: 'down' | 'up' = 'down',
  amount?: number
): Promise<void> {
  const scrollAmount = amount ?? (200 + Math.floor(Math.random() * 400));
  const steps = 5 + Math.floor(Math.random() * 8);

  for (let i = 0; i < steps; i++) {
    // Easing: fast start, slow end (like real scroll momentum)
    const progress = i / steps;
    const eased = 1 - Math.pow(1 - progress, 2);
    const chunk = (scrollAmount / steps) * (direction === 'down' ? 1 : -1);

    try {
      await page.evaluate((dy: number) => {
        window.scrollBy({ top: dy, behavior: 'auto' });
      }, chunk);
    } catch {}

    await new Promise(r => setTimeout(r, 30 + Math.random() * 50));
  }
}

// ── Full page dwell with human scrolling ──────────────────────
export async function dwellHuman(page: any, durationMs: number): Promise<void> {
  const start = Date.now();
  let scrollY = 0;
  let phase: 'reading' | 'scrolling' | 'paused' = 'reading';

  // Get mouse starting position
  let mouseX = 300 + Math.random() * 600;
  let mouseY = 200 + Math.random() * 300;

  while (Date.now() - start < durationMs) {
    const remaining = durationMs - (Date.now() - start);
    if (remaining < 200) break;

    // Random phase selection mimicking human reading
    const rand = Math.random();
    if (rand < 0.4) {
      // Scroll down (most common behavior)
      const scrollAmt = 80 + Math.random() * 250;
      await humanScroll(page, 'down', scrollAmt);
      scrollY += scrollAmt;
      await new Promise(r => setTimeout(r, 400 + Math.random() * 800));

    } else if (rand < 0.55 && scrollY > 200) {
      // Occasionally scroll up (re-reading)
      const scrollAmt = 50 + Math.random() * 100;
      await humanScroll(page, 'up', scrollAmt);
      scrollY -= scrollAmt;
      await new Promise(r => setTimeout(r, 300 + Math.random() * 500));

    } else if (rand < 0.7) {
      // Move mouse naturally (looking at content)
      const newX = Math.max(50, Math.min(1400, mouseX + (Math.random() - 0.5) * 400));
      const newY = Math.max(50, Math.min(700, mouseY + (Math.random() - 0.5) * 300));
      await humanMouseMove(page, mouseX, mouseY, newX, newY);
      mouseX = newX; mouseY = newY;
      await new Promise(r => setTimeout(r, 200 + Math.random() * 600));

    } else {
      // Reading pause (no movement)
      await new Promise(r => setTimeout(r, 600 + Math.random() * 1500));
    }
  }
}

// ── Human-like click with pre-hover ───────────────────────────
export async function humanClick(page: any, element: any): Promise<void> {
  try {
    const box = await element.boundingBox();
    if (!box) { await element.click(); return; }

    // Target: center with slight random offset
    const targetX = box.x + box.width * (0.3 + Math.random() * 0.4);
    const targetY = box.y + box.height * (0.3 + Math.random() * 0.4);

    // Get current mouse position (estimate)
    const fromX = 400 + Math.random() * 600;
    const fromY = 300 + Math.random() * 300;

    // Move mouse toward element first (hover)
    await humanMouseMove(page, fromX, fromY, targetX + (Math.random() - 0.5) * 20, targetY + (Math.random() - 0.5) * 10);
    await new Promise(r => setTimeout(r, 80 + Math.random() * 120));

    // Natural click timing
    await page.mouse.down();
    await new Promise(r => setTimeout(r, 40 + Math.random() * 80)); // mousedown duration
    await page.mouse.up();

  } catch { await element.click(); }
}

// ── Random pause mimicking human thinking ─────────────────────
export function thinkPause(min = 500, max = 2000): Promise<void> {
  return new Promise(r => setTimeout(r, min + Math.random() * (max - min)));
}
