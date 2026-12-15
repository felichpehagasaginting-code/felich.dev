import type { Metadata, Viewport } from 'next';
import dynamic from 'next/dynamic';
import { Poppins, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import ThemeProvider from '@/components/ThemeProvider';
import ThemeMetaSync from '@/components/ThemeMetaSync';
import DynamicFavicon from '@/components/DynamicFavicon';
import DynamicClientComponents from '@/components/DynamicClientComponents';
import { createMetadata, siteConfig } from '@/lib/seo';

const AdaptiveBackground = dynamic(() => import('@/components/AdaptiveBackground'));
const ScrollProgress = dynamic(() => import('@/components/ScrollProgress'));
const SmoothScroll = dynamic(() => import('@/components/SmoothScroll'));
const LiveVisitorBadge = dynamic(() => import('@/components/LiveVisitorBadge'));
const IntroAnimation = dynamic(() => import('@/components/IntroAnimation'));

const poppins = Poppins({ subsets: ['latin'], variable: '--font-poppins', weight: ['400', '500', '600', '700'] });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', weight: ['400', '500'] });

export const metadata: Metadata = {
  ...createMetadata(),
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: '%s | Felich',
  },
  keywords: ['felich', 'software engineer', 'open-source contributor', 'ai engineer', 'machine learning', 'portfolio', 'fullstack developer', 'next.js', 'typescript'],
  authors: [{ name: siteConfig.author, url: siteConfig.url }],
  creator: siteConfig.author,
};

export const viewport: Viewport = {
  themeColor: '#EAF4CE',
  width: 'device-width',
  initialScale: 1,
};

const THEME_INIT_SCRIPT = `(function(){try{var raw=localStorage.getItem('felich-portfolio-layout');if(!raw)return;var data=JSON.parse(raw);var t=data&&data.state&&data.state.theme;if(t==='noir'||t==='vanilla'||t==='violet'){var h=document.documentElement;h.classList.remove('theme-vanilla','theme-noir','theme-violet');h.classList.add('theme-'+t);h.classList.toggle('dark',t==='noir');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="theme-vanilla" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <link rel="preconnect" href="https://firestore.googleapis.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://firestore.googleapis.com" />
      </head>
      <body className={`${poppins.variable} ${mono.variable} font-sans antialiased bg-[var(--bg-base)] text-[var(--text-primary)] transition-colors duration-300 selection:bg-primary/20`}>
        {/* Skip Navigation — WCAG 2.4.1: allows keyboard users to bypass repetitive nav blocks */}
        <a href="#main-content" className="skip-nav">
          Skip to main content
        </a>
        <Providers>
          <ThemeProvider>
            <DynamicFavicon />
            <ThemeMetaSync />
            <DynamicClientComponents />
            <ScrollProgress />
            <AdaptiveBackground />
            <LiveVisitorBadge showViews={true} />

            <SmoothScroll>
              <IntroAnimation />
              <div className="min-h-screen flex">
                <Sidebar />
                <MobileNav />
                <main id="main-content" className="flex-1 min-w-0 pt-14 lg:pt-0 relative">
                  <div className="max-w-5xl mx-auto px-6 sm:px-10 md:px-12 pt-8 pb-32 lg:py-16">
                    {children}
                  </div>
                </main>
              </div>
            </SmoothScroll>
          </ThemeProvider>
        </Providers>
      </body>
    </html>
  );
}
