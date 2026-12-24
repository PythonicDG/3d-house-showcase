import type { Metadata } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import './globals.css';

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-serif',
  display: 'swap',
});

const sans = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Verdant Villa — Interactive 3D Architectural Showcase',
  description:
    'Explore a modern two-storey bungalow with rooftop terrace in real-time 3D. Inspect floor plans, step inside every room, toggle day and night lighting, and take a cinematic walkthrough.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body className="font-sans antialiased bg-[#ece8e0] text-stone-900 overflow-hidden">
        {children}
      </body>
    </html>
  );
}
