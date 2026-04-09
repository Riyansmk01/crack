// ═══════════════════════════════════════════════════════════════
// PROVISION WORKERS — All 3 units, 4 workers total
// Anti-detection grade deployment
// ═══════════════════════════════════════════════════════════════

const BACKEND = 'http://localhost:3001';

const WORKERS_CONFIG = [
  // Unit 1 (HIGH CPM banner) — 2 workers
  { name: '🔥 Unit1-Alpha',    target_url: 'http://localhost:3001/ads/1', clicks_per_minute: 3, use_proxy: false, headless: true, dwell_time_ms: 5000, session_rotate_every: 3 },
  { name: '🔥 Unit1-Beta',     target_url: 'http://localhost:3001/ads/1', clicks_per_minute: 3, use_proxy: false, headless: true, dwell_time_ms: 5000, session_rotate_every: 3 },
  // Unit 2 (push/redirect) — 1 worker
  { name: '💚 Unit2-Alpha',    target_url: 'http://localhost:3001/ads/2', clicks_per_minute: 4, use_proxy: false, headless: true, dwell_time_ms: 5000, session_rotate_every: 3 },
  // Unit 3 (invoke banner) — 1 worker
  { name: '💜 Unit3-Alpha',    target_url: 'http://localhost:3001/ads/3', clicks_per_minute: 4, use_proxy: false, headless: true, dwell_time_ms: 5000, session_rotate_every: 3 },
];

async function apiFetch(path: string, method = 'GET', body?: any) {
  const res = await fetch(`${BACKEND}${path}`, {
    method, headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

async function main() {
  console.log('\n🚀 CPA Bot — Anti-Detection Provision (4 Workers / 3 Units)\n');
  console.log('Backend:', BACKEND);
  console.log('━'.repeat(58));

  try {
    await apiFetch('/health');
    console.log('✅ Backend online\n');
  } catch {
    console.error('❌ Backend offline! Jalankan: cd backend && npm run dev');
    process.exit(1);
  }

  // Stop all existing
  try {
    const r = await apiFetch('/api/command', 'POST', { type: 'stop_all' });
    if ((r.stopped || 0) > 0) {
      console.log(`⛔ Stopped ${r.stopped} running workers`);
      await new Promise(r => setTimeout(r, 2000));
    }
  } catch {}

  const existing  = await apiFetch('/api/workers');
  const byName    = new Map((existing.data || []).map((w: any) => [w.name, w]));
  console.log(`📋 Existing workers: ${existing.total}\n`);

  const toStart: { id: string; name: string }[] = [];

  for (const def of WORKERS_CONFIG) {
    if (byName.has(def.name)) {
      const w = byName.get(def.name);
      console.log(`⏭️  Reuse: ${def.name} (${w.id.slice(0,8)})`);
      toStart.push({ id: w.id, name: def.name });
    } else {
      try {
        const res = await apiFetch('/api/workers', 'POST', def);
        console.log(`✅ Created: ${def.name} → ${res.data.id.slice(0,8)}`);
        toStart.push({ id: res.data.id, name: def.name });
      } catch (e: any) {
        console.error(`❌ Failed to create ${def.name}: ${e.message}`);
      }
    }
  }

  console.log(`\n${'━'.repeat(58)}`);
  console.log(`▶️  Starting ${toStart.length} workers...\n`);
  await new Promise(r => setTimeout(r, 500));

  let started = 0;
  for (const { id, name } of toStart) {
    try {
      await apiFetch('/api/command', 'POST', { type: 'start', worker_id: id });
      console.log(`✅ Started: ${name}`);
      started++;
      await new Promise(r => setTimeout(r, 800));
    } catch (e: any) {
      if (e.message?.includes('already running')) {
        console.log(`ℹ️  Already running: ${name}`);
        started++;
      } else {
        console.error(`❌ ${name}: ${e.message}`);
      }
    }
  }

  console.log(`\n${'━'.repeat(58)}`);
  console.log(`🎯 ${started}/${toStart.length} workers started\n`);
  console.log('📊 UNIT DISTRIBUTION:');
  console.log('   Unit 1 (HIGH CPM Banner)  → 2 workers × 3 CPM');
  console.log('   Unit 2 (Push/Redirect)    → 1 worker  × 4 CPM');
  console.log('   Unit 3 (Invoke Banner)    → 1 worker  × 4 CPM');
  console.log('\n🛡️  ANTI-DETECTION FEATURES:');
  console.log('   ✅ Referrer chain (ref page → ad page)');
  console.log('   ✅ Wait for ad render before click');
  console.log('   ✅ Natural article reading (3-6s)');
  console.log('   ✅ 5s dwell on destination + human scroll');
  console.log('   ✅ Session rotate every 3 clicks (realistic)');
  console.log('   ✅ Chrome 135 UA + Windows fingerprint');
  console.log('   ✅ Bezier curve mouse movement');
  console.log('   ✅ Canvas/WebGL/AudioContext spoof');
  console.log('   ✅ Random cycle gap 1-4 seconds\n');
  console.log('📊 Dashboard: http://localhost:3000/dashboard');
  console.log('📝 Live logs: http://localhost:3000/logs\n');
}

main().catch(e => { console.error('Fatal:', e.message); process.exit(1); });
