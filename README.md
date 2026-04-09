# 🤖 CPA Bot Controller — Adsterra Auto-Click System

Multi-worker Puppeteer automation system dengan Next.js dashboard, Node.js backend, dan Supabase realtime.

## 🚀 Quick Start

### 1. Setup Supabase Schema
Buka Supabase SQL Editor dan paste isi file `supabase/schema.sql`

### 2. Install Backend
```bash
cd backend
npm install
```

### 3. Install Frontend
```bash
cd frontend
npm install
```

### 4. Start Backend (Terminal 1)
```bash
cd backend
npm run dev
```
Backend berjalan di `http://localhost:3001`

### 5. Start Frontend (Terminal 2)
```bash
cd frontend
npm run dev
```
Frontend berjalan di `http://localhost:3000`

## 🏗️ Struktur Error Diagnosis
- Backend offline? → `cd backend && npm install && npm run dev`
- Puppeteer error? → Pastikan Chrome terinstall di `C:\Program Files\Google\Chrome\...`
- Supabase error? → Jalankan schema.sql di Supabase SQL Editor dulu

## ⚙️ Environment Variables

### Backend (.env)
```
SUPABASE_URL=https://gdpnhsbixddaxwvlgcbx.supabase.co
SUPABASE_SERVICE_KEY=<your-service-role-key>
PORT=3001
PROXY_LIST=http://proxy1:port,http://proxy2:port  # optional
```

### Frontend (.env.local)
```
NEXT_PUBLIC_SUPABASE_URL=https://gdpnhsbixddaxwvlgcbx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
```

## 📋 Features
- **Dashboard** — Realtime stats, global control panel, worker grid, chart, logs
- **Workers** — Create/manage workers, per-worker start/stop/restart
- **Reports** — Daily analytics, 7-day history, worker performance ranking
- **Live Logs** — Terminal-style log stream dengan filter & export
- **Results** — Click results table dengan filter & CSV export
- **Preview** — Screenshot browser tiap worker secara live

## 🤖 Worker Anti-Detection
- Puppeteer Extra + Stealth Plugin
- 40+ User Agent rotation
- Random viewport + device fingerprint
- Human-like mouse movement & delays
- Proxy rotation support
- Browser fingerprint rotation every 15 clicks
- Separate Chrome profiles per worker
