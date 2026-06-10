'use client';

import Link from 'next/link';

export default function Home() {
  return (
    <main className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '4rem 1rem' }}>
      
      <div className="glass-panel animate-fade-in" style={{ padding: '4rem 2rem', maxWidth: '800px', width: '100%' }}>
        <h1 className="text-gradient hover-lift" style={{ display: 'inline-block' }}>Find Your Perfect Game Partner</h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '3rem', maxWidth: '600px', margin: '0 auto 3rem' }}>
          Connect with locals for chess, badminton, carrom, and more. Stop waiting and start playing in your society or nearby grounds!
        </p>

        <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/register" className="btn btn-primary hover-lift" style={{ fontSize: '1.1rem', padding: '1rem 2.5rem' }}>
            Get Started
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: '0.5rem' }}>
              <path d="M5 12h14"></path>
              <path d="m12 5 7 7-7 7"></path>
            </svg>
          </Link>
          <Link href="/dashboard" className="btn btn-secondary hover-lift" style={{ fontSize: '1.1rem', padding: '1rem 2.5rem' }}>
            Go to Dashboard
          </Link>
        </div>
      </div>
      
      {/* Decorative background blur elements */}
      <div style={{ position: 'absolute', top: '10%', left: '20%', width: '300px', height: '300px', background: 'var(--primary)', borderRadius: '50%', filter: 'blur(100px)', opacity: '0.15', zIndex: '-1' }}></div>
      <div style={{ position: 'absolute', bottom: '10%', right: '20%', width: '400px', height: '400px', background: 'var(--secondary)', borderRadius: '50%', filter: 'blur(120px)', opacity: '0.15', zIndex: '-1' }}></div>
    </main>
  );
}
