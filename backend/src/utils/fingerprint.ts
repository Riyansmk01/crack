// ═══════════════════════════════════════════════════════════════
// BROWSER FINGERPRINT RANDOMIZER
// Makes each session look like a unique human user
// ═══════════════════════════════════════════════════════════════

export interface Fingerprint {
  viewport: { width: number; height: number };
  deviceScaleFactor: number;
  colorDepth: number;
  pixelDepth: number;
  platform: string;
  hardwareConcurrency: number;
  deviceMemory: number;
  maxTouchPoints: number;
  webGL: { vendor: string; renderer: string };
  fonts: string[];
  languages: string[];
}

const PLATFORMS = [
  'Win32',
  'Win64',
  'MacIntel',
  'Linux x86_64',
  'Linux armv81',
];

const WEBGL_CONFIGS = [
  { vendor: 'Google Inc. (NVIDIA)', renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3070 Direct3D11 vs_5_0 ps_5_0, D3D11)' },
  { vendor: 'Google Inc. (AMD)', renderer: 'ANGLE (AMD, AMD Radeon RX 6700 XT Direct3D11 vs_5_0 ps_5_0, D3D11)' },
  { vendor: 'Google Inc. (Intel)', renderer: 'ANGLE (Intel, Intel(R) UHD Graphics 770 Direct3D11 vs_5_0 ps_5_0, D3D11)' },
  { vendor: 'Google Inc. (NVIDIA)', renderer: 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1080 Ti Direct3D11 vs_5_0 ps_5_0, D3D11)' },
  { vendor: 'Apple Inc.', renderer: 'Apple GPU' },
  { vendor: 'Google Inc. (NVIDIA)', renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4090 Direct3D11 vs_5_0 ps_5_0, D3D11)' },
  { vendor: 'Mesa/X.org', renderer: 'llvmpipe (LLVM 15.0.6, 256 bits)' },
];

const COMMON_FONTS = [
  'Arial', 'Helvetica', 'Times New Roman', 'Courier New', 'Verdana',
  'Georgia', 'Palatino', 'Garamond', 'Comic Sans MS', 'Trebuchet MS',
  'Arial Black', 'Impact', 'Segoe UI', 'Tahoma', 'Calibri',
];

const VIEWPORT_PRESETS = [
  { width: 1920, height: 1080 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1536, height: 864 },
  { width: 1280, height: 720 },
  { width: 1600, height: 900 },
  { width: 2560, height: 1440 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1680, height: 1050 },
];

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateFingerprint(): Fingerprint {
  const baseViewport = pickRandom(VIEWPORT_PRESETS);
  const jitterW = rand(-20, 20);
  const jitterH = rand(-10, 10);

  const languages = ['en-US'];
  if (Math.random() > 0.5) languages.push('en');
  if (Math.random() > 0.7) languages.push('id');

  return {
    viewport: {
      width: baseViewport.width + jitterW,
      height: baseViewport.height + jitterH,
    },
    deviceScaleFactor: Math.random() > 0.3 ? 1 : 2,
    colorDepth: 24,
    pixelDepth: 24,
    platform: pickRandom(PLATFORMS),
    hardwareConcurrency: pickRandom([2, 4, 6, 8, 12, 16]),
    deviceMemory: pickRandom([2, 4, 8, 16, 32]),
    maxTouchPoints: 0,
    webGL: pickRandom(WEBGL_CONFIGS),
    fonts: COMMON_FONTS.slice(0, rand(8, 15)),
    languages,
  };
}

export async function applyFingerprint(page: any, fp: Fingerprint): Promise<void> {
  await page.setViewport({
    width: fp.viewport.width,
    height: fp.viewport.height,
    deviceScaleFactor: fp.deviceScaleFactor,
  });

  await page.evaluateOnNewDocument((fpData: Fingerprint) => {
    // Override navigator properties
    Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => fpData.hardwareConcurrency });
    Object.defineProperty(navigator, 'deviceMemory', { get: () => fpData.deviceMemory });
    Object.defineProperty(navigator, 'maxTouchPoints', { get: () => fpData.maxTouchPoints });
    Object.defineProperty(navigator, 'platform', { get: () => fpData.platform });
    Object.defineProperty(navigator, 'languages', { get: () => fpData.languages });
    Object.defineProperty(navigator, 'language', { get: () => fpData.languages[0] });
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined });

    // Override screen properties
    Object.defineProperty(screen, 'colorDepth', { get: () => fpData.colorDepth });
    Object.defineProperty(screen, 'pixelDepth', { get: () => fpData.pixelDepth });
    Object.defineProperty(screen, 'width', { get: () => fpData.viewport.width });
    Object.defineProperty(screen, 'height', { get: () => fpData.viewport.height });

    // Override WebGL fingerprint
    const getParameter = WebGLRenderingContext.prototype.getParameter;
    WebGLRenderingContext.prototype.getParameter = function(parameter: number) {
      if (parameter === 37445) return fpData.webGL.vendor;
      if (parameter === 37446) return fpData.webGL.renderer;
      return getParameter.call(this, parameter);
    };

    // Add chrome runtime
    (window as any).chrome = {
      runtime: {},
      loadTimes: () => ({}),
      csi: () => ({}),
    };

    // Remove automation flags
    delete (window as any).__webdriver_evaluate;
    delete (window as any).__selenium_evaluate;
    delete (window as any).__fxdriver_evaluate;
    delete (window as any).__driver_unwrapped;
    delete (window as any).__webdriver_unwrapped;
    delete (window as any).__driver_evaluate;
    delete (window as any).__selenium_unwrapped;
    delete (window as any).__fxdriver_unwrapped;
  }, fp);
}
