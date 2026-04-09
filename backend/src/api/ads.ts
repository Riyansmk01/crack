// ═══════════════════════════════════════════════════════════════
// ADS PAGES — 3 Premium realistic content pages
// Unit 1: Tech blog  | Unit 2: Lifestyle  | Unit 3: E-commerce
// + /ref/:id  — referer landing pages (organic traffic simulation)
// ═══════════════════════════════════════════════════════════════

import { Router, Request, Response } from 'express';
const router = Router();

// ── UNIT 1: Tech Blog (High CPM banner) ─────────────────────────
function unit1Page(): string {
  return `<!DOCTYPE html><html lang="id">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="Kecerdasan buatan kini mengubah cara kerja jutaan orang. Pelajari dampak nyata AI terhadap produktivitas dan masa depan karier Anda di 2025.">
<title>AI Mengubah Cara Kerja: 5 Fakta yang Wajib Kamu Tahu di 2025 | TechNewsID</title>
<link rel="canonical" href="https://technewsid.com/ai-cara-kerja-2025">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#f0f2f5;font-family:Georgia,serif;color:#222;font-size:17px;line-height:1.85}
.topbar{background:#0f172a;color:#fff;padding:10px 20px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:100}
.logo{font:800 20px Arial;color:#38bdf8;letter-spacing:-0.5px}
.nav a{color:#94a3b8;text-decoration:none;margin-left:18px;font:14px Arial}
.nav a:hover{color:#38bdf8}
.wrap{max-width:1140px;margin:0 auto;padding:24px 16px;display:grid;grid-template-columns:1fr 300px;gap:28px}
@media(max-width:768px){.wrap{grid-template-columns:1fr}}
.card{background:#fff;border-radius:6px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.hero{height:280px;background:linear-gradient(135deg,#0f172a,#1e3a5f);display:flex;align-items:center;justify-content:center;font-size:56px}
.body{padding:28px 32px}
.cat{font:700 11px Arial;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;margin-bottom:10px}
h1{font-size:27px;line-height:1.3;color:#111;margin-bottom:14px;font-weight:700}
.meta{display:flex;gap:16px;margin-bottom:24px;padding-bottom:18px;border-bottom:1px solid #f0f0f0;font:13px Arial;color:#888}
.meta strong{color:#444}
.content p{margin-bottom:18px}
.content h2{font-size:21px;margin:28px 0 12px;color:#0f172a;border-left:4px solid #38bdf8;padding-left:12px}
.content blockquote{border-left:4px solid #38bdf8;margin:22px 0;padding:14px 18px;background:#f8fafc;color:#555;font-style:italic;font-size:16px}
.content ul{margin:0 0 18px 24px}
.content ul li{margin-bottom:8px}
.ad-slot{background:#f8fafc;border:1px solid #e2e8f0;border-radius:4px;padding:10px 10px 6px;margin:26px 0;text-align:center;min-height:80px}
.ad-slot span{display:block;font:10px Arial;color:#bbb;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px}
.tag{display:inline-block;background:#f1f5f9;color:#64748b;font:12px Arial;padding:4px 10px;border-radius:20px;margin:3px;text-decoration:none}
.tag:hover{background:#38bdf8;color:#fff}
/* Sidebar */
.sidebar-card{background:#fff;border-radius:6px;padding:18px;margin-bottom:18px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.sidebar-card h3{font:700 11px Arial;letter-spacing:1px;text-transform:uppercase;color:#94a3b8;margin-bottom:12px;padding-bottom:8px;border-bottom:2px solid #38bdf8}
.rel-item{display:flex;gap:10px;margin-bottom:12px;align-items:flex-start}
.rel-thumb{width:56px;height:46px;background:#e2e8f0;border-radius:3px;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0}
.rel-title{font:13px/1.4 Arial;color:#334155}
.rel-title a{color:#334155;text-decoration:none}
.rel-title a:hover{color:#38bdf8}
.ad-sidebar{background:#f8fafc;border:1px solid #e2e8f0;padding:10px;text-align:center;min-height:200px;border-radius:4px}
footer{background:#0f172a;color:#64748b;text-align:center;padding:20px;font:13px Arial;margin-top:28px}
footer a{color:#94a3b8;margin:0 8px;text-decoration:none}
#progress{position:fixed;top:0;left:0;height:3px;background:#38bdf8;z-index:9999;transition:width .15s}
</style></head>
<body>
<div id="progress"></div>
<header class="topbar">
  <div class="logo">TechNewsID</div>
  <nav class="nav">
    <a href="#">Beranda</a><a href="#">Teknologi</a><a href="#">Bisnis</a><a href="#">Startup</a>
  </nav>
</header>
<div class="wrap">
<main>
<article class="card">
  <div class="hero">🤖</div>
  <div class="body">
    <div class="cat">Teknologi & AI</div>
    <h1>AI Mengubah Cara Kerja Jutaan Orang: 5 Fakta Mengejutkan di 2025</h1>
    <div class="meta">
      <span>Oleh <strong>Reza Firmansyah</strong></span>
      <span>09 April 2025</span>
      <span>📖 6 menit baca</span>
      <span>👁 14.203 views</span>
    </div>
    <div class="content">
      <p>Kecerdasan buatan bukan lagi sekadar wacana di jurnal ilmiah. Di 2025, AI sudah masuk ke meja kerja jutaan profesional Indonesia — dari akuntan yang memakai ChatGPT untuk merangkum laporan, hingga dokter yang menggunakan AI diagnostik untuk mempercepat analisis hasil lab.</p>

      <!-- AD SLOT 1 (PRIMARY) -->
      <div class="ad-slot" id="ad-zone-primary">
        <span>Advertisement</span>
        <script src="https://pl28641257.profitablecpmratenetwork.com/f5/86/c0/f586c06f854641d156a0ca3fb570b0c3.js"></script>
      </div>

      <h2>1. 70% Pekerjaan Kantor Sudah Tersentuh AI</h2>
      <p>Riset McKinsey 2025 menyebut bahwa <strong>70% pekerjaan white-collar</strong> sudah memiliki setidaknya satu komponen yang bisa diotomasi AI. Ini bukan berarti semua pekerjaan itu akan hilang, tapi cara mengerjakannya berubah drastis.</p>
      <blockquote>"Bukan AI yang akan menggantikan Anda. Tapi orang yang menggunakan AI akan menggantikan orang yang tidak."<br><em>— Satya Nadella, CEO Microsoft</em></blockquote>

      <h2>2. Produktivitas Naik 37% dengan AI</h2>
      <p>Studi dari Stanford dan MIT menemukan bahwa pekerja yang menggunakan tools AI dalam pekerjaan sehari-hari melaporkan kenaikan produktivitas rata-rata 37%. Yang menarik: kenaikan terbesar justru dialami oleh pekerja dengan kemampuan awal yang lebih rendah.</p>
      <ul>
        <li>Tim support yang menggunakan AI: resolusi tiket naik 35%</li>
        <li>Programmer dengan AI coding assistant: output naik 56%</li>
        <li>Marketer dengan AI copywriting: waktu produksi konten turun 60%</li>
      </ul>

      <!-- AD SLOT 2 (MID-ARTICLE) -->
      <div class="ad-slot" id="ad-zone-mid">
        <span>Sponsored Content</span>
        <script src="https://pl28641257.profitablecpmratenetwork.com/f5/86/c0/f586c06f854641d156a0ca3fb570b0c3.js"></script>
      </div>

      <h2>3. Profesi Baru Lahir Setiap Bulan</h2>
      <p>World Economic Forum memperkirakan 97 juta pekerjaan baru akan tercipta dari gelombang AI. Di Indonesia sendiri, permintaan untuk posisi seperti <em>AI Product Manager</em>, <em>Prompt Engineer</em>, dan <em>Data Labeling Specialist</em> naik 180% sepanjang 2024.</p>

      <h2>4. Tidak Perlu Jadi Programmer untuk Memanfaatkan AI</h2>
      <p>Platform no-code seperti Bubble, Make.com, dan Zapier — kini diperkuat AI — memungkinkan siapa pun membangun otomasi bisnis tanpa menulis satu baris kode pun. UMKM di Indonesia kini bisa memiliki sistem CRM, inventory otomatis, dan chatbot 24 jam hanya dengan modal waktu belajar seminggu.</p>

      <!-- AD SLOT 3 (BOTTOM PRIMARY) -->
      <div class="ad-slot" id="ad-zone-bottom">
        <span>Advertisement</span>
        <script src="https://pl28641257.profitablecpmratenetwork.com/f5/86/c0/f586c06f854641d156a0ca3fb570b0c3.js"></script>
      </div>

      <h2>5. Regulasi AI Indonesia Akan Berlaku 2025</h2>
      <p>Pemerintah Indonesia sedang memfinalisasi kerangka regulasi AI nasional yang akan mengatur etika, keamanan data, dan tanggung jawab pengembang. Perusahaan yang tidak siap bakal terkena sanksi — opening besar bagi konsultan dan auditor AI yang terverifikasi.</p>

      <div style="margin-top:24px">
        <a class="tag" href="#">#AI</a><a class="tag" href="#">#Teknologi</a>
        <a class="tag" href="#">#Produktivitas</a><a class="tag" href="#">#Karier2025</a>
      </div>

      <!-- AD SLOT 4 (AFTER CONTENT) -->
      <div class="ad-slot" id="ad-zone-secondary" style="margin-top:24px">
        <span>Advertisement</span>
        <script src="https://pl28641257.profitablecpmratenetwork.com/f5/86/c0/f586c06f854641d156a0ca3fb570b0c3.js"></script>
      </div>
    </div>
  </div>
</article>
</main>
<aside>
  <div class="sidebar-card">
    <h3>Sponsor</h3>
    <div class="ad-sidebar" id="ad-zone-sidebar">
      <script src="https://pl28641257.profitablecpmratenetwork.com/f5/86/c0/f586c06f854641d156a0ca3fb570b0c3.js"></script>
    </div>
  </div>
  <div class="sidebar-card">
    <h3>Artikel Terkait</h3>
    <div class="rel-item"><div class="rel-thumb">💡</div><div class="rel-title"><a href="#">10 Tools AI Gratis Terbaik untuk Produktivitas Kerja 2025</a></div></div>
    <div class="rel-item"><div class="rel-thumb">📈</div><div class="rel-title"><a href="#">Startup AI Indonesia Raih Investasi $50 Juta di Silicon Valley</a></div></div>
    <div class="rel-item"><div class="rel-thumb">🎓</div><div class="rel-title"><a href="#">5 Sertifikasi AI yang Paling Dicari Perusahaan Indonesia</a></div></div>
    <div class="rel-item"><div class="rel-thumb">🔐</div><div class="rel-title"><a href="#">Deepfake Makin Canggih: Cara Mendeteksinya</a></div></div>
  </div>
  <div class="sidebar-card">
    <h3>Iklan</h3>
    <div class="ad-sidebar" id="ad-zone-sidebar2">
      <script src="https://pl28641257.profitablecpmratenetwork.com/f5/86/c0/f586c06f854641d156a0ca3fb570b0c3.js"></script>
    </div>
  </div>
</aside>
</div>
<footer>
  <a href="#">Beranda</a><a href="#">Tentang</a><a href="#">Privasi</a><a href="#">Iklan</a><a href="#">Kontak</a>
  <p style="margin-top:10px">© 2025 TechNewsID · Seluruh hak cipta dilindungi</p>
</footer>
<script>
window.addEventListener('scroll',function(){var el=document.getElementById('progress');if(!el)return;var s=window.pageYOffset,d=document.documentElement.scrollHeight-window.innerHeight;el.style.width=Math.min(100,d>0?s/d*100:0)+'%'});
</script>
</body></html>`;
}

// ── UNIT 2: Lifestyle (Push/Redirect) ────────────────────────────
function unit2Page(): string {
  return `<!DOCTYPE html><html lang="id">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="Tips hidup sehat dan gaya hidup modern untuk kaum urban Indonesia. Temukan rahasia produktivitas, kesehatan, dan keseimbangan hidup.">
<title>7 Kebiasaan Pagi yang Dipakai Orang Sukses Dunia | GayaHidupKita</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#fef9f0;font-family:Georgia,serif;color:#2d2d2d;font-size:17px;line-height:1.85}
.topbar{background:#b45309;color:#fff;padding:11px 20px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:100}
.logo{font:800 20px Arial;color:#fef3c7}
.nav a{color:#fde68a;text-decoration:none;margin-left:16px;font:14px Arial}
.wrap{max-width:1100px;margin:0 auto;padding:24px 16px;display:grid;grid-template-columns:1fr 280px;gap:24px}
@media(max-width:768px){.wrap{grid-template-columns:1fr}}
.card{background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,.08)}
.hero{height:260px;background:linear-gradient(135deg,#92400e,#d97706);display:flex;align-items:center;justify-content:center;font-size:52px}
.body{padding:28px}
.cat{font:700 11px Arial;letter-spacing:1.5px;text-transform:uppercase;color:#b45309;margin-bottom:10px}
h1{font-size:26px;line-height:1.3;color:#111;margin-bottom:14px;font-weight:700}
.meta{font:13px Arial;color:#888;margin-bottom:22px;padding-bottom:16px;border-bottom:1px solid #f0ebe0}
.content p{margin-bottom:18px}
.content h2{font-size:20px;margin:26px 0 12px;color:#92400e;border-left:4px solid #d97706;padding-left:12px}
.ad-slot{border:1px solid #fde68a;background:#fffbeb;padding:10px;margin:24px 0;text-align:center;min-height:80px;border-radius:4px}
.ad-slot span{display:block;font:10px Arial;color:#bbb;text-transform:uppercase;margin-bottom:4px}
.cpa-link{display:inline-block;background:#b45309;color:#fff;padding:14px 32px;font:700 16px Arial;border-radius:6px;text-decoration:none;margin:12px 0}
.cpa-link:hover{background:#92400e}
.sidebar-card{background:#fff;border-radius:8px;padding:16px;margin-bottom:16px;box-shadow:0 1px 4px rgba(0,0,0,.08)}
.sidebar-card h3{font:700 11px Arial;letter-spacing:1px;text-transform:uppercase;color:#b45309;margin-bottom:10px}
.ad-sidebar{border:1px solid #fde68a;background:#fffbeb;padding:8px;text-align:center;min-height:180px;border-radius:4px}
footer{background:#78350f;color:#fde68a;text-align:center;padding:18px;font:12px Arial;margin-top:24px}
footer a{color:#fef3c7;margin:0 8px;text-decoration:none}
</style></head>
<body>
<header class="topbar">
  <div class="logo">GayaHidupKita</div>
  <nav class="nav"><a href="#">Beranda</a><a href="#">Kesehatan</a><a href="#">Keuangan</a><a href="#">Mode</a></nav>
</header>
<div class="wrap">
<main>
<article class="card">
  <div class="hero">🌅</div>
  <div class="body">
    <div class="cat">Gaya Hidup & Produktivitas</div>
    <h1>7 Kebiasaan Pagi yang Dipakai Orang-Orang Sukses di Seluruh Dunia</h1>
    <div class="meta">Oleh <strong>Indah Permata</strong> · 09 April 2025 · 👁 9.847 views</div>
    <div class="content">
      <p>Pernah bertanya-tanya apa yang Jeff Bezos, Oprah Winfrey, dan para CEO Indonesia lakukan di jam 5-7 pagi? Ternyata, ada pola yang sangat konsisten di antara orang-orang yang mencapai kesuksesan besar dalam hidup mereka.</p>

      <!-- AD SLOT 1 -->
      <div class="ad-slot" id="ad-zone-primary">
        <span>Partner Content</span>
        <a href="https://www.profitablecpmratenetwork.com/ch4aknis?key=d51a684a99c8fe40dbfad77d053acbc0"
           target="_blank" id="cpa-offer-1" class="cpa-link">
          🎯 Dapatkan Penawaran Eksklusif Hari Ini →
        </a>
      </div>

      <h2>1. Bangun Sebelum Fajar (05.00 – 05.30)</h2>
      <p>Tim Cook dari Apple bangun jam 03.45 pagi. Indra Nooyi (mantan CEO PepsiCo) selalu mulai hari jam 04.00. Kenapa? Karena jam-jam awal pagi adalah satu-satunya waktu tanpa distraksi — tidak ada email masuk, tidak ada rapat, tidak ada notifikasi.</p>
      <p>Penelitian dari University of Toronto menemukan bahwa orang yang bangun pagi melaporkan tingkat kebahagiaan dan kesehatan yang lebih tinggi secara konsisten.</p>

      <!-- AD SLOT 2 -->
      <div class="ad-slot" id="ad-zone-mid">
        <span>Advertisement</span>
        <a href="https://www.profitablecpmratenetwork.com/ch4aknis?key=d51a684a99c8fe40dbfad77d053acbc0"
           target="_blank" id="cpa-offer-2" class="cpa-link" style="background:#d97706">
          💰 Lihat Program Spesial →
        </a>
      </div>

      <h2>2. Olahraga 20-45 Menit</h2>
      <p>Bukan hanya soal fisik — olahraga pagi meningkatkan BDNF (Brain-Derived Neurotrophic Factor), protein yang secara harfiah membuat otak Anda bekerja lebih baik. Sebuah studi di Harvard menunjukkan bahwa 20 menit jogging setara dengan efek antidepresan.</p>

      <h2>3. Meditasi atau Jurnal 10 Menit</h2>
      <p>Arianna Huffington, Ray Dalio, hingga banyak pengusaha sukses Indonesia meluangkan 10-15 menit untuk meditasi atau menulis jurnal reflektif. Tujuannya bukan spiritual — ini tentang mengatur pikiran sebelum dunia luar mulai mendominasi agenda Anda.</p>

      <!-- AD SLOT 3 -->
      <div class="ad-slot" id="ad-zone-bottom">
        <span>Sponsored</span>
        <a href="https://www.profitablecpmratenetwork.com/ch4aknis?key=d51a684a99c8fe40dbfad77d053acbc0"
           target="_blank" id="cpa-offer-3" class="cpa-link">
          ✨ Cek Penawaran Terbatas →
        </a>
      </div>

      <h2>4. Sarapan Bernutrisi</h2>
      <p>Skip sarapan adalah salah satu kebiasaan terburuk yang bisa dilakukan otak Anda. Glukosa dari sarapan bergizi adalah bahan bakar utama sistem saraf. Tanpa itu, pengambilan keputusan, memori kerja, dan kreativitas semuanya menurun signifikan sebelum jam 10 pagi.</p>
    </div>
  </div>
</article>
</main>
<aside>
  <div class="sidebar-card">
    <h3>Sponsor</h3>
    <div class="ad-sidebar" id="ad-zone-sidebar">
      <a href="https://www.profitablecpmratenetwork.com/ch4aknis?key=d51a684a99c8fe40dbfad77d053acbc0"
         target="_blank" id="cpa-sidebar" class="cpa-link" style="margin:30px 0">
        🎁 Klaim Reward
      </a>
    </div>
  </div>
  <div class="sidebar-card">
    <h3>Populer</h3>
    <p style="font:13px Arial;color:#666;margin-bottom:8px"><a href="#" style="color:#b45309">• Diet sehat tanpa lapar untuk pekerja kantoran</a></p>
    <p style="font:13px Arial;color:#666;margin-bottom:8px"><a href="#" style="color:#b45309">• Cara tidur 6 jam tapi tetap segar seharian</a></p>
    <p style="font:13px Arial;color:#666"><a href="#" style="color:#b45309">• 5 suplemen yang benar-benar terbukti sains</a></p>
  </div>
</aside>
</div>
<footer>
  <a href="#">Beranda</a><a href="#">Tentang</a><a href="#">Privasi</a><a href="#">Kontak</a>
  <p style="margin-top:8px">© 2025 GayaHidupKita · Informasi kesehatan dan gaya hidup Indonesia</p>
</footer>
</body></html>`;
}

// ── UNIT 3: E-commerce/Promo (Invoke Banner) ─────────────────────
function unit3Page(): string {
  return `<!DOCTYPE html><html lang="id">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="Promo spesial elektronik, gadget, dan aksesoris terbaik dengan harga terjangkau. Cicilan 0% dan gratis ongkir seluruh Indonesia.">
<title>Promo Gadget Terbaik April 2025 – Cicilan 0% | GadgetDeals.id</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#f0fdf4;font-family:Arial,sans-serif;color:#111;font-size:16px;line-height:1.7}
.topbar{background:#065f46;color:#fff;padding:11px 20px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:100}
.logo{font:800 20px Arial;color:#6ee7b7}
.nav a{color:#a7f3d0;text-decoration:none;margin-left:16px;font:14px Arial}
.wrap{max-width:1100px;margin:0 auto;padding:24px 16px}
.hero-banner{background:linear-gradient(135deg,#065f46,#10b981);border-radius:10px;padding:32px;color:#fff;margin-bottom:24px;display:flex;align-items:center;justify-content:space-between}
.hero-banner h1{font-size:28px;line-height:1.3;max-width:500px}
.hero-badge{font-size:52px}
.product-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:24px}
@media(max-width:768px){.product-grid{grid-template-columns:1fr}}
.product-card{background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,.08);transition:transform .2s}
.product-card:hover{transform:translateY(-2px)}
.product-img{height:140px;display:flex;align-items:center;justify-content:center;font-size:44px}
.product-img.blue{background:#dbeafe}
.product-img.purple{background:#ede9fe}
.product-img.yellow{background:#fef9c3}
.product-img.green{background:#dcfce7}
.product-body{padding:14px}
.product-name{font:700 15px Arial;color:#111;margin-bottom:4px}
.product-price{font:700 18px Arial;color:#065f46}
.product-old{font:13px Arial;color:#888;text-decoration:line-through;margin-left:6px}
.product-badge{display:inline-block;background:#ef4444;color:#fff;font:700 11px Arial;padding:2px 8px;border-radius:20px;margin-bottom:6px}
.btn-buy{display:block;background:#10b981;color:#fff;text-align:center;padding:9px;font:700 14px Arial;border-radius:6px;text-decoration:none;margin-top:10px}
.btn-buy:hover{background:#065f46}
.ad-slot{background:#f0fdf4;border:1px solid #a7f3d0;border-radius:6px;padding:10px;margin:24px 0;text-align:center;min-height:80px}
.ad-slot span{display:block;font:10px Arial;color:#bbb;text-transform:uppercase;margin-bottom:4px}
.features{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:24px 0}
@media(max-width:768px){.features{grid-template-columns:repeat(2,1fr)}}
.feature{background:#fff;border-radius:8px;padding:16px;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.feature-icon{font-size:28px;margin-bottom:8px}
.feature-title{font:700 13px Arial;color:#065f46}
.feature-desc{font:12px Arial;color:#888;margin-top:4px}
footer{background:#064e3b;color:#6ee7b7;text-align:center;padding:16px;font:13px Arial;margin-top:24px}
footer a{color:#a7f3d0;margin:0 8px;text-decoration:none}
</style></head>
<body>
<header class="topbar">
  <div class="logo">GadgetDeals</div>
  <nav class="nav"><a href="#">Beranda</a><a href="#">Promo</a><a href="#">Gadget</a><a href="#">Aksesoris</a></nav>
</header>
<div class="wrap">
  <div class="hero-banner">
    <div>
      <p style="font:700 12px Arial;letter-spacing:1.5px;color:#6ee7b7;text-transform:uppercase;margin-bottom:8px">Promo Spesial April 2025</p>
      <h1>Gadget Terbaik, Harga Terjangkau — Cicilan 0% untuk Semua!</h1>
      <p style="margin-top:12px;color:#a7f3d0;font-size:15px">Gratis ongkir ke seluruh Indonesia · Garansi resmi 1 tahun</p>
    </div>
    <div class="hero-badge">📱</div>
  </div>

  <!-- AD SLOT 1 -->
  <div class="ad-slot" id="ad-zone-primary">
    <span>Advertisement</span>
    <div id="container-f15f24c92d7542d43782e6df9c4ca4ea-1"></div>
    <script async data-cfasync="false" src="https://pl28641539.profitablecpmratenetwork.com/f15f24c92d7542d43782e6df9c4ca4ea/invoke.js"></script>
  </div>

  <div class="features">
    <div class="feature"><div class="feature-icon">🚚</div><div class="feature-title">Gratis Ongkir</div><div class="feature-desc">Seluruh Indonesia</div></div>
    <div class="feature"><div class="feature-icon">💳</div><div class="feature-title">Cicilan 0%</div><div class="feature-desc">Semua bank</div></div>
    <div class="feature"><div class="feature-icon">🛡️</div><div class="feature-title">Garansi Resmi</div><div class="feature-desc">1 tahun pabrik</div></div>
    <div class="feature"><div class="feature-icon">↩️</div><div class="feature-title">Retur 30 Hari</div><div class="feature-desc">Tanpa pertanyaan</div></div>
  </div>

  <h2 style="font-size:20px;margin:8px 0 16px;color:#065f46">🔥 Produk Terlaris Minggu Ini</h2>
  <div class="product-grid">
    <div class="product-card"><div class="product-img blue">📱</div><div class="product-body"><span class="product-badge">HEMAT 30%</span><div class="product-name">Smartphone 5G Pro Series</div><div><span class="product-price">Rp 2.499.000</span><span class="product-old">Rp 3.599.000</span></div><a href="#" class="btn-buy">Beli Sekarang</a></div></div>
    <div class="product-card"><div class="product-img purple">💻</div><div class="product-body"><span class="product-badge">TERLARIS</span><div class="product-name">Laptop Ultra Slim 14"</div><div><span class="product-price">Rp 5.299.000</span><span class="product-old">Rp 6.999.000</span></div><a href="#" class="btn-buy">Beli Sekarang</a></div></div>
    <div class="product-card"><div class="product-img yellow">⌚</div><div class="product-body"><span class="product-badge">EKSKLUSIF</span><div class="product-name">Smartwatch Fitness Pro</div><div><span class="product-price">Rp 899.000</span><span class="product-old">Rp 1.399.000</span></div><a href="#" class="btn-buy">Beli Sekarang</a></div></div>
  </div>

  <!-- AD SLOT 2 -->
  <div class="ad-slot" id="ad-zone-secondary">
    <span>Advertisement</span>
    <div id="container-f15f24c92d7542d43782e6df9c4ca4ea-2"></div>
    <script async data-cfasync="false" src="https://pl28641539.profitablecpmratenetwork.com/f15f24c92d7542d43782e6df9c4ca4ea/invoke.js"></script>
  </div>

  <div class="product-grid">
    <div class="product-card"><div class="product-img green">🎧</div><div class="product-body"><span class="product-badge">FLASH SALE</span><div class="product-name">TWS Earbuds Noise Cancelling</div><div><span class="product-price">Rp 349.000</span><span class="product-old">Rp 549.000</span></div><a href="#" class="btn-buy">Beli Sekarang</a></div></div>
    <div class="product-card"><div class="product-img blue">📷</div><div class="product-body"><span class="product-badge">BARU</span><div class="product-name">Action Camera 4K Pro</div><div><span class="product-price">Rp 1.199.000</span><span class="product-old">Rp 1.799.000</span></div><a href="#" class="btn-buy">Beli Sekarang</a></div></div>
    <div class="product-card"><div class="product-img purple">🖱️</div><div class="product-body"><span class="product-badge">HEMAT 40%</span><div class="product-name">Mouse Wireless Silent RGB</div><div><span class="product-price">Rp 199.000</span><span class="product-old">Rp 329.000</span></div><a href="#" class="btn-buy">Beli Sekarang</a></div></div>
  </div>

  <!-- AD SLOT 3 -->
  <div class="ad-slot" id="ad-zone-bottom">
    <span>Sponsored</span>
    <div id="container-f15f24c92d7542d43782e6df9c4ca4ea-3"></div>
    <script async data-cfasync="false" src="https://pl28641539.profitablecpmratenetwork.com/f15f24c92d7542d43782e6df9c4ca4ea/invoke.js"></script>
  </div>
</div>
<footer>
  <a href="#">Beranda</a><a href="#">Promo</a><a href="#">Tentang</a><a href="#">Privasi</a>
  <p style="margin-top:8px">© 2025 GadgetDeals.id · Platform gadget terpercaya Indonesia</p>
</footer>
</body></html>`;
}

// ── REF pages (organic referrer simulation) ───────────────────────
function refPage(unitId: string, adsUrl: string): string {
  const titles: Record<string, string> = {
    '1': 'Teknologi AI 2025 - Pencarian Google',
    '2': 'Gaya Hidup Sehat - Rekomendasi Artikel',
    '3': 'Promo Gadget Terbaik - Hasil Pencarian',
  };
  return `<!DOCTYPE html><html lang="id">
<head><meta charset="UTF-8"><title>${titles[unitId] || 'Artikel'}</title>
<style>body{font-family:Arial,sans-serif;max-width:640px;margin:40px auto;padding:0 16px;color:#333}
.result{margin-bottom:24px;padding:16px;border:1px solid #e0e0e0;border-radius:6px;cursor:pointer}
.result:hover{background:#f7f7f7}.result-title{color:#1a0dab;font-size:18px;font-weight:bold;margin-bottom:4px}
.result-url{color:#006621;font-size:13px;margin-bottom:6px}.result-desc{color:#545454;font-size:14px;line-height:1.5}
.search-bar{background:#fff;border:1px solid #ccc;border-radius:24px;padding:10px 20px;font-size:16px;width:100%;margin-bottom:24px}
h2{font-size:14px;color:#70757a;margin-bottom:16px}</style></head>
<body>
<input class="search-bar" type="text" value="${titles[unitId]}" readonly>
<h2>Sekitar 1.240.000.000 hasil (0,42 detik)</h2>
<div class="result" id="target-result" onclick="window.location.href='${adsUrl}'">
  <div class="result-title">${titles[unitId]?.replace(' - Pencarian Google', '').replace(' - Rekomendasi Artikel', '').replace(' - Hasil Pencarian', '')} | Artikel Lengkap</div>
  <div class="result-url">localhost:3001/ads/${unitId}</div>
  <div class="result-desc">Baca artikel lengkap dan terpercaya. Informasi terkini yang diverifikasi oleh para ahli. Klik untuk membaca lebih lanjut...</div>
</div>
<div class="result">
  <div class="result-title">Panduan Lengkap 2025 - Info Terpercaya</div>
  <div class="result-url">contoh-artikel2.co.id</div>
  <div class="result-desc">Temukan informasi terlengkap seputar topik ini. Dipercaya lebih dari 2 juta pembaca setiap bulannya.</div>
</div>
<div class="result">
  <div class="result-title">Update Terbaru - Berita dan Ulasan</div>
  <div class="result-url">portal-berita.id</div>
  <div class="result-desc">Berita terkini dan terpercaya. Ikuti perkembangan terbaru setiap hari bersama kami.</div>
</div>
</body></html>`;
}

// ── Routes ─────────────────────────────────────────────────────────
router.get('/1', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store');
  res.send(unit1Page());
});

router.get('/2', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store');
  res.send(unit2Page());
});

router.get('/3', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store');
  res.send(unit3Page());
});

// Organic referrer landing pages
router.get('/ref/:id', (req: Request, res: Response) => {
  const id = req.params.id;
  const port = process.env.PORT || '3001';
  const adsUrl = `http://localhost:${port}/ads/${id}`;
  if (!['1','2','3'].includes(id)) return res.status(404).send('Not found');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.send(refPage(id, adsUrl));
});

router.get('/', (_req: Request, res: Response) => {
  res.json({ units: [
    { id: '1', label: 'PREMIUM — Tech Blog (profitablecpmratenetwork banner)', url: `http://localhost:${process.env.PORT||3001}/ads/1`, ref: `http://localhost:${process.env.PORT||3001}/ads/ref/1` },
    { id: '2', label: 'Lifestyle Blog (push/redirect)', url: `http://localhost:${process.env.PORT||3001}/ads/2`, ref: `http://localhost:${process.env.PORT||3001}/ads/ref/2` },
    { id: '3', label: 'E-commerce (invoke banner)', url: `http://localhost:${process.env.PORT||3001}/ads/3`, ref: `http://localhost:${process.env.PORT||3001}/ads/ref/3` },
  ]});
});

export default router;
