import { ReactNode } from 'react';
import Navigation from './Navigation';
import Head from 'next/head';

interface Props {
  title?: string;
  children: ReactNode;
}

export default function DashboardLayout({ title = 'Dashboard', children }: Props) {
  return (
    <>
      <Head>
        <title>{title} | Claude Cost Optimizer</title>
        <meta name="description" content="Real-time monitoring dashboard for Claude API cost optimization" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
      </Head>

      <div className="min-h-screen bg-surface-900 text-slate-100 font-sans">
        <Navigation />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <footer className="border-t border-surface-700 py-4 text-center text-xs text-slate-600 mt-8">
          Claude Cost Optimizer Dashboard &mdash; Powered by Next.js &amp; Vercel
        </footer>
      </div>
    </>
  );
}
