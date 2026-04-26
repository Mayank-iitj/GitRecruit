import type { Metadata } from 'next';

import Header from '@/components/Header';

import './globals.css';

export const metadata: Metadata = {
    title: 'GitRecruit AI',
    description: '2-Minute GitHub recruiter simulation engine with recruiter-style scoring and actionable feedback.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en">
            <body className="min-h-screen bg-black text-slate-100 antialiased">
                <Header />
                <main>{children}</main>
            </body>
        </html>
    );
}