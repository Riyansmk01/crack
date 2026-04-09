// ═══════════════════════════════════════════════════════════════
// STEALTH INJECTIONS — Comprehensive anti-bot detection bypass
// Injected into every page before any scripts run
// ═══════════════════════════════════════════════════════════════

export const STEALTH_SCRIPT = `
(function() {
  'use strict';

  // ── 1. Remove webdriver flag ───────────────────────────────
  try {
    Object.defineProperty(navigator, 'webdriver', {
      get: () => false,
      configurable: true,
    });
  } catch(e) {}

  // ── 2. Spoof navigator.plugins (Chrome has plugins) ────────
  try {
    const makePlugin = (name, description, filename, mimeTypes) => {
      const plugin = Object.create(Plugin.prototype);
      Object.defineProperties(plugin, {
        name:        { value: name,        enumerable: true },
        description: { value: description, enumerable: true },
        filename:    { value: filename,    enumerable: true },
        length:      { value: mimeTypes.length, enumerable: true },
      });
      mimeTypes.forEach((mt, i) => { plugin[i] = mt; });
      return plugin;
    };
    const pdfPlugin = makePlugin('Chrome PDF Plugin', 'Portable Document Format', 'internal-pdf-viewer', []);
    const pdfViewer = makePlugin('Chrome PDF Viewer', '', 'mhjfbmdgcfjbbpaeojofohoefgiehjai', []);
    const nacl      = makePlugin('Native Client', '', 'internal-nacl-plugin', []);
    const pluginArr = [pdfPlugin, pdfViewer, nacl];
    Object.defineProperty(pluginArr, 'item', { value: (i) => pluginArr[i] });
    Object.defineProperty(navigator, 'plugins', {
      get: () => pluginArr,
      configurable: true,
    });
  } catch(e) {}

  // ── 3. Realistic languages (Indonesian Chrome) ─────────────
  try {
    Object.defineProperty(navigator, 'languages', {
      get: () => ['id-ID', 'id', 'en-US', 'en'],
      configurable: true,
    });
    Object.defineProperty(navigator, 'language', {
      get: () => 'id-ID',
      configurable: true,
    });
  } catch(e) {}

  // ── 4. Fix permissions API ─────────────────────────────────
  try {
    const originalQuery = window.navigator.permissions.query.bind(navigator.permissions);
    navigator.permissions.query = (params) => {
      if (params.name === 'notifications') {
        return Promise.resolve({ state: 'prompt', name: 'notifications', onchange: null, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true });
      }
      return originalQuery(params);
    };
  } catch(e) {}

  // ── 5. Fix window.chrome (must be present in real Chrome) ──
  try {
    if (!window.chrome) {
      window.chrome = {
        app: {
          isInstalled: false,
          InstallState: { DISABLED: 'disabled', INSTALLED: 'installed', NOT_INSTALLED: 'not_installed' },
          RunningState: { CANNOT_RUN: 'cannot_run', READY_TO_RUN: 'ready_to_run', RUNNING: 'running' },
        },
        csi: function() { return { startE: Date.now(), onloadT: Date.now(), pageT: Math.random() * 1000 + 200, tran: 15 }; },
        loadTimes: function() { return {
          commitLoadTime: Date.now() / 1000 - Math.random() * 0.5,
          connectionInfo: 'http/1.1',
          finishDocumentLoadTime: Date.now() / 1000 - Math.random() * 0.1,
          finishLoadTime: Date.now() / 1000,
          firstPaintAfterLoadTime: 0,
          firstPaintTime: Date.now() / 1000 - Math.random() * 0.3,
          navigationType: 'Other',
          npnNegotiatedProtocol: 'unknown',
          requestTime: Date.now() / 1000 - Math.random(),
          startLoadTime: Date.now() / 1000 - Math.random(),
          wasAlternateProtocolAvailable: false,
          wasFetchedViaSpdy: false,
          wasNpnNegotiated: false,
        }; },
        runtime: {
          PlatformOs: { MAC: 'mac', WIN: 'win', ANDROID: 'android', CROS: 'cros', LINUX: 'linux', OPENBSD: 'openbsd' },
          PlatformArch: { ARM: 'arm', ARM64: 'arm64', X86_32: 'x86-32', X86_64: 'x86-64', MIPS: 'mips', MIPS64: 'mips64' },
          PlatformNaclArch: { ARM: 'arm', X86_32: 'x86-32', X86_64: 'x86-64', MIPS: 'mips', MIPS64: 'mips64' },
          RequestUpdateCheckStatus: { THROTTLED: 'throttled', NO_UPDATE: 'no_update', UPDATE_AVAILABLE: 'update_available' },
          OnInstalledReason: { INSTALL: 'install', UPDATE: 'update', CHROME_UPDATE: 'chrome_update', SHARED_MODULE_UPDATE: 'shared_module_update' },
          OnRestartRequiredReason: { APP_UPDATE: 'app_update', OS_UPDATE: 'os_update', PERIODIC: 'periodic' },
          id: undefined,
          connect: function() {},
          sendMessage: function() {},
        },
      };
    }
  } catch(e) {}

  // ── 6. Canvas fingerprint — add micro noise ─────────────────
  try {
    const origToDataURL = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL = function(type, ...args) {
      const ctx = this.getContext('2d');
      if (ctx) {
        const imageData = ctx.getImageData(0, 0, this.width || 1, this.height || 1);
        for (let i = 0; i < imageData.data.length; i += 100) {
          imageData.data[i] = imageData.data[i] ^ (Math.random() * 3 | 0);
        }
        ctx.putImageData(imageData, 0, 0);
      }
      return origToDataURL.apply(this, [type, ...args]);
    };
  } catch(e) {}

  // ── 7. WebGL vendor/renderer spoofing ──────────────────────
  try {
    const getParam = WebGLRenderingContext.prototype.getParameter;
    WebGLRenderingContext.prototype.getParameter = function(param) {
      if (param === 37445) return 'Google Inc. (NVIDIA)';
      if (param === 37446) return 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)';
      return getParam.apply(this, [param]);
    };
    const getParam2 = WebGL2RenderingContext.prototype.getParameter;
    WebGL2RenderingContext.prototype.getParameter = function(param) {
      if (param === 37445) return 'Google Inc. (NVIDIA)';
      if (param === 37446) return 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)';
      return getParam2.apply(this, [param]);
    };
  } catch(e) {}

  // ── 8. AudioContext fingerprint ────────────────────────────
  try {
    const origGetChannelData = AudioBuffer.prototype.getChannelData;
    AudioBuffer.prototype.getChannelData = function(...args) {
      const data = origGetChannelData.apply(this, args);
      for (let i = 0; i < data.length; i += 100) {
        data[i] += (Math.random() - 0.5) * 0.0001;
      }
      return data;
    };
  } catch(e) {}

  // ── 9. Fix navigator.connection ────────────────────────────
  try {
    if (!navigator.connection) {
      Object.defineProperty(navigator, 'connection', {
        get: () => ({ downlink: 10, effectiveType: '4g', rtt: 50, saveData: false }),
      });
    }
  } catch(e) {}

  // ── 10. Fix screen & hardware ──────────────────────────────
  try {
    Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });
    Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 });
    Object.defineProperty(screen, 'colorDepth', { get: () => 24 });
    Object.defineProperty(screen, 'pixelDepth', { get: () => 24 });
  } catch(e) {}

  // ── 11. Timezone ────────────────────────────────────────────
  try {
    const origDateTimeFormat = Intl.DateTimeFormat;
    Intl.DateTimeFormat = function(locales, options) {
      if (!options) options = {};
      if (!options.timeZone) options.timeZone = 'Asia/Jakarta';
      return new origDateTimeFormat(locales, options);
    };
    Object.assign(Intl.DateTimeFormat, origDateTimeFormat);
  } catch(e) {}

  // ── 12. Remove automation-related properties ────────────────
  try {
    delete window.cdc_adoQpoasnfa76pfcZLmcfl_Array;
    delete window.cdc_adoQpoasnfa76pfcZLmcfl_Promise;
    delete window.cdc_adoQpoasnfa76pfcZLmcfl_Symbol;
  } catch(e) {}

  // ── 13. Spoof battery API ──────────────────────────────────
  try {
    navigator.getBattery = async () => ({
      charging: true,
      chargingTime: 0,
      dischargingTime: Infinity,
      level: 0.87 + Math.random() * 0.1,
      addEventListener: () => {},
    });
  } catch(e) {}

  // ── 14. Override toString to hide injections ───────────────
  try {
    const nativeToString = Function.prototype.toString;
    Function.prototype.toString = function() {
      if (this === Function.prototype.toString) return 'function toString() { [native code] }';
      if (this.name && ['getParameter', 'toDataURL', 'getChannelData'].includes(this.name)) {
        return \`function \${this.name}() { [native code] }\`;
      }
      return nativeToString.call(this);
    };
  } catch(e) {}

})();
`;

// ── Apply all stealth to a page ────────────────────────────────
export async function applyStealthScript(page: any): Promise<void> {
  try {
    // Inject BEFORE any page scripts run
    await page.evaluateOnNewDocument(STEALTH_SCRIPT);
  } catch {}
}

// ── Extra headers that real Chrome sends ──────────────────────
export const CHROME_HEADERS = {
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
  'Accept-Encoding': 'gzip, deflate, br, zstd',
  'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
  'Cache-Control': 'max-age=0',
  'Sec-Ch-Ua': '"Google Chrome";v="135", "Not-A.Brand";v="8", "Chromium";v="135"',
  'Sec-Ch-Ua-Mobile': '?0',
  'Sec-Ch-Ua-Platform': '"Windows"',
  'Sec-Fetch-Dest': 'document',
  'Sec-Fetch-Mode': 'navigate',
  'Sec-Fetch-Site': 'none',
  'Sec-Fetch-User': '?1',
  'Upgrade-Insecure-Requests': '1',
};
