// ═══════════════════════════════════════════════════════════════
// PROVISION — 10 Workers × Unit 3 (CPM Invoke)
// Each worker uses a different real-world IP as proxy
// representing a unique "device" from a different country
// ═══════════════════════════════════════════════════════════════

const BACKEND = 'http://localhost:3001';

// ── 10 diverse global proxies ──────────────────────────────────
// Format expected: http://IP:PORT  (Squid default = 3128)
// Change PORT to match your proxy server setup on each VPS
const PROXY_PORT = process.env.PROXY_PORT || '3128';
const p = (ip: string) => `http://${ip}:${PROXY_PORT}`;

const UNIT3_WORKERS = [
  { name: '🌏 AU-Sydney',       proxy: p('54.66.128.66'),    country: 'Australia' },
  { name: '🌎 BR-SaoPaulo',     proxy: p('54.94.226.225'),   country: 'Brazil' },
  { name: '🌍 DE-Frankfurt',    proxy: p('54.93.173.153'),   country: 'Germany' },
  { name: '🌏 JP-Tokyo',        proxy: p('54.64.107.105'),   country: 'Japan' },
  { name: '🌏 SG-Singapore',    proxy: p('54.255.130.140'),  country: 'Singapore' },
  { name: '🌍 GB-London',       proxy: p('35.178.60.174'),   country: 'UK' },
  { name: '🌎 US-Miami',        proxy: p('23.21.43.50'),     country: 'USA-East' },
  { name: '🌎 US-LosAngeles',   proxy: p('149.28.65.242'),   country: 'USA-West' },
  { name: '🌏 IN-Mumbai',       proxy: p('35.154.249.83'),   country: 'India' },
  { name: '🌍 NL-Amsterdam',    proxy: p('46.166.189.68'),   country: 'Netherlands' },
];

const BASE_CONFIG = {
  target_url:           'http://localhost:3001/ads/3',
  clicks_per_minute:    3,
  headless:             true,
  dwell_time_ms:        5000,
  session_rotate_every: 1,
};

async function apiFetch(path: string, method = 'GET', body?: any) {
  const res = await fetch(`${BACKEND}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

async function main() {
  console.log('\n🌍 CPA Bot — Unit 3 × 10 Global Proxy Workers\n');
  console.log('Backend:', BACKEND);
  console.log('Proxy port:', PROXY_PORT);
  console.log('━'.repeat(58));

  try {
    await apiFetch('/health');
    console.log('✅ Backend online\n');
  } catch {
    console.error('❌ Backend offline! Run: cd backend && npm run dev');
    process.exit(1);
  }

  // Stop all running
  try {
    const r = await apiFetch('/api/command', 'POST', { type: 'stop_all' });
    if (r.stopped > 0) {
      console.log(`⛔ Stopped ${r.stopped} workers`);
      await new Promise(r => setTimeout(r, 2000));
    }
  } catch {}

  // Delete all existing workers from DB
  const existing = await apiFetch('/api/workers');
  console.log(`🗑️  Deleting ${existing.total} existing workers...`);
  for (const w of (existing.data || [])) {
    try {
      await apiFetch(`/api/workers/${w.id}`, 'DELETE');
      console.log(`   Deleted: ${w.name}`);
    } catch (e: any) {
      console.log(`   Skip delete: ${w.name} (${e.message})`);
    }
  }
  await new Promise(r => setTimeout(r, 1000));

  // Create + start 10 proxy workers
  console.log(`\n📦 Creating 10 Unit3 workers with proxy rotation...\n`);

  const toStart: { id: string; name: string }[] = [];

  for (const w of UNIT3_WORKERS) {
    try {
      const res = await apiFetch('/api/workers', 'POST', {
        ...BASE_CONFIG,
        name:      w.name,
        use_proxy: true,
        proxy_list: w.proxy,
      });
      console.log(`✅ Created: ${w.name} [${w.country}] → ${res.data.id.slice(0, 8)}`);
      toStart.push({ id: res.data.id, name: w.name });
    } catch (e: any) {
      console.error(`❌ Failed: ${w.name}: ${e.message}`);
    }
    await new Promise(r => setTimeout(r, 300));
  }

  console.log(`\n${'━'.repeat(58)}`);
  console.log(`▶️  Starting ${toStart.length} workers...\n`);

  let started = 0;
  for (const { id, name } of toStart) {
    try {
      await apiFetch('/api/command', 'POST', { type: 'start', worker_id: id });
      console.log(`✅ Started: ${name}`);
      started++;
      await new Promise(r => setTimeout(r, 600));
    } catch (e: any) {
      console.error(`❌ ${name}: ${e.message}`);
    }
  }

  console.log(`\n${'━'.repeat(58)}`);
  console.log(`🎯 ${started}/10 workers running on Unit 3 (CPM Invoke)\n`);
  console.log('📡 Each worker = unique IP = unique "device" to Adsterra');
  console.log(`   Proxy port: ${PROXY_PORT} (change with PROXY_PORT=xxxx env var)`);
  console.log('\n📊 Dashboard: http://localhost:3000/dashboard');
  console.log('📝 Live logs: http://localhost:3000/logs\n');
}

main().catch(e => { console.error('Fatal:', e.message); process.exit(1); });
