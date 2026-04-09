// ═══════════════════════════════════════════════════════════════
// PROXY ROTATOR
// Round-robin rotation with health check and fallback
// ═══════════════════════════════════════════════════════════════

interface ProxyEntry {
  url: string;
  healthy: boolean;
  failCount: number;
  lastChecked: Date | null;
  lastUsed: Date | null;
}

export class ProxyRotator {
  private proxies: ProxyEntry[] = [];
  private currentIndex = 0;

  constructor(proxyList: string[] = []) {
    this.loadProxies(proxyList);
  }

  loadProxies(proxyList: string[]): void {
    this.proxies = proxyList
      .map(p => p.trim())
      .filter(p => p.length > 0)
      .map(url => ({
        url,
        healthy: true,
        failCount: 0,
        lastChecked: null,
        lastUsed: null,
      }));
    console.log(`[ProxyRotator] Loaded ${this.proxies.length} proxies`);
  }

  getNext(): string | null {
    if (this.proxies.length === 0) return null;

    const healthyProxies = this.proxies.filter(p => p.healthy);
    if (healthyProxies.length === 0) {
      // Reset all and retry
      this.proxies.forEach(p => {
        p.healthy = true;
        p.failCount = 0;
      });
      return this.proxies[0]?.url || null;
    }

    const proxy = healthyProxies[this.currentIndex % healthyProxies.length];
    this.currentIndex++;
    proxy.lastUsed = new Date();
    return proxy.url;
  }

  markFailed(proxyUrl: string): void {
    const proxy = this.proxies.find(p => p.url === proxyUrl);
    if (proxy) {
      proxy.failCount++;
      proxy.lastChecked = new Date();
      if (proxy.failCount >= 3) {
        proxy.healthy = false;
        console.log(`[ProxyRotator] Proxy marked unhealthy: ${proxyUrl}`);
      }
    }
  }

  markHealthy(proxyUrl: string): void {
    const proxy = this.proxies.find(p => p.url === proxyUrl);
    if (proxy) {
      proxy.failCount = 0;
      proxy.healthy = true;
      proxy.lastChecked = new Date();
    }
  }

  getStats() {
    return {
      total: this.proxies.length,
      healthy: this.proxies.filter(p => p.healthy).length,
      unhealthy: this.proxies.filter(p => !p.healthy).length,
      proxies: this.proxies.map(p => ({
        url: p.url.replace(/\/\/.*@/, '//***@'), // mask credentials
        healthy: p.healthy,
        failCount: p.failCount,
        lastUsed: p.lastUsed,
      })),
    };
  }

  hasProxies(): boolean {
    return this.proxies.length > 0;
  }
}

// Parse proxy string to Puppeteer format
export function parseProxy(proxyStr: string): {
  server: string;
  username?: string;
  password?: string;
} | null {
  try {
    const url = new URL(proxyStr);
    return {
      server: `${url.protocol}//${url.hostname}:${url.port}`,
      username: url.username || undefined,
      password: url.password || undefined,
    };
  } catch {
    // Try simple format: ip:port
    if (/^\d+\.\d+\.\d+\.\d+:\d+$/.test(proxyStr)) {
      return { server: `http://${proxyStr}` };
    }
    return null;
  }
}

// Singleton instance
export const proxyRotator = new ProxyRotator(
  process.env.PROXY_LIST ? process.env.PROXY_LIST.split(',').filter(Boolean) : []
);
