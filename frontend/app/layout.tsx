import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CPA Bot Controller | Adsterra Auto-Click System',
  description: 'Professional CPA Bot Management Dashboard — Multi-worker Puppeteer automation system for Adsterra ads',
  keywords: ['CPA', 'Bot', 'Adsterra', 'Auto Click', 'Dashboard'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;900&family=JetBrains+Mono:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-dark-900 text-white antialiased">
        {children}
      </body>
    </html>
  );
}
