'use client';

// Replaces the root layout when active, so no intl provider or global CSS is
// available here: text is bilingual and styles are inline.
export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  const btn: React.CSSProperties = {
    padding: '10px 20px',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    textDecoration: 'none',
  };

  return (
    <html lang="am">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#1a1a2e',
          color: '#f5f0e8',
          fontFamily: "'Noto Sans Ethiopic', 'Nyala', system-ui, sans-serif",
          textAlign: 'center',
          padding: 24,
        }}
      >
        <div
          style={{
            maxWidth: 440,
            width: '100%',
            padding: 32,
            borderRadius: 16,
            border: '1px solid rgba(212,165,54,0.25)',
            background: '#16213e',
          }}
        >
          <div style={{ fontSize: 48, color: '#d4a536', lineHeight: 1 }} aria-hidden="true">
            ✠
          </div>
          <h1 style={{ fontSize: 22, margin: '16px 0 4px' }}>ችግር ተፈጥሯል</h1>
          <h2 style={{ fontSize: 16, margin: 0, fontWeight: 400, color: 'rgba(245,240,232,0.7)' }}>
            Something went wrong
          </h2>
          <p style={{ fontSize: 14, color: 'rgba(245,240,232,0.6)', marginTop: 16, lineHeight: 1.6 }}>
            ያልተጠበቀ ስህተት ተከስቷል። እባክዎ እንደገና ይሞክሩ።
            <br />
            An unexpected error occurred. Please try again.
          </p>
          {error.digest && (
            <p style={{ fontSize: 12, fontFamily: 'monospace', color: 'rgba(245,240,232,0.3)' }}>
              {error.digest}
            </p>
          )}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 24 }}>
            <button
              type="button"
              onClick={() => unstable_retry()}
              style={{ ...btn, background: '#d4a536', color: '#1a1a2e', border: 'none' }}
            >
              እንደገና ይሞክሩ / Try again
            </button>
            {/* Plain <a> on purpose: forces a full reload after a root-level crash */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" style={{ ...btn, color: '#d4a536', border: '1px solid rgba(212,165,54,0.4)' }}>
              ወደ መነሻ ገጽ / Home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
