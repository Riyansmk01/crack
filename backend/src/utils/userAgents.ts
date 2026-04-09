// ═══════════════════════════════════════════════════════════════
// USER AGENTS — Real Windows 11 + Chrome 135 UAs matching IP 118.127.62.179
// Only use recent Chrome versions (130-135) to look current
// ═══════════════════════════════════════════════════════════════

// Windows 11 + Chrome 130-135 (the most common real-world UAs)
const USER_AGENTS = [
  // Chrome 135
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.7049.52 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.7049.42 Safari/537.36',
  // Chrome 134
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.6998.178 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.6998.165 Safari/537.36',
  // Chrome 133
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36',
  // Chrome 132
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36',
  // Windows 10 (also common in Indonesia)
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.7049.52 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.6998.89 Safari/537.36',
];

// Match UA version to Sec-Ch-Ua header
export function getUAWithHeaders(): { ua: string; secChUa: string; secChUaFullVersion: string } {
  const idx = Math.floor(Math.random() * USER_AGENTS.length);
  const ua = USER_AGENTS[idx];

  // Extract Chrome version from UA
  const match = ua.match(/Chrome\/([\d.]+)/);
  const version = match ? match[1] : '135.0.0.0';
  const major = version.split('.')[0];

  return {
    ua,
    secChUa: `"Google Chrome";v="${major}", "Not-A.Brand";v="8", "Chromium";v="${major}"`,
    secChUaFullVersion: `"${version}"`,
  };
}

export function getRandomUA(): string {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

// Indonesian language preferences
export function getRandomAcceptLanguage(): string {
  const langs = [
    'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
    'id-ID,id;q=0.9,en;q=0.8',
    'id,en-US;q=0.9,en;q=0.8',
  ];
  return langs[Math.floor(Math.random() * langs.length)];
}
