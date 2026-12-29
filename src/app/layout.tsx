import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { GameHydrationProvider } from '@/components/providers/GameHydrationProvider';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Frustration Thrower — 3D Web Stress-Relief Action Game',
  description:
    'A private, fictional 3D stress-relief action game built with Three.js, React Three Fiber, and Rapier Physics.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full dark antialiased`}
    >
      <body className="min-h-full bg-[#070709] text-zinc-100 font-sans selection:bg-red-600/40 selection:text-white">
        <GameHydrationProvider>{children}</GameHydrationProvider>
      </body>
    </html>
  );
}
