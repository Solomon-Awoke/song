import { ImageResponse } from 'next/og';

// No Ge'ez (Ethiopic) font is bundled in the repo, and ImageResponse's default
// font has no Ethiopic glyphs, so this card uses English text only.
export const alt = 'EOTC Mezmur — Ethiopian Orthodox Tewahedo Church spiritual songs';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const GOLD = '#d4a536';
const GOLD_LIGHT = '#f0d080';

function Cross() {
  const bar = 44; // arm thickness
  const len = 260; // full length of each bar
  const knob = 76; // circular arm ends
  const arm = (style: React.CSSProperties) => (
    <div style={{ position: 'absolute', background: GOLD, borderRadius: 10, ...style }} />
  );
  const end = (left: number, top: number) => (
    <div
      style={{
        position: 'absolute',
        left: left - knob / 2,
        top: top - knob / 2,
        width: knob,
        height: knob,
        borderRadius: knob,
        border: `12px solid ${GOLD}`,
        background: '#16213e',
        display: 'flex',
      }}
    />
  );
  const c = len / 2;
  return (
    <div style={{ position: 'relative', width: len + knob, height: len + knob, display: 'flex' }}>
      <div style={{ position: 'absolute', left: knob / 2, top: knob / 2, width: len, height: len, display: 'flex' }}>
        {arm({ left: c - bar / 2, top: 0, width: bar, height: len })}
        {arm({ left: 0, top: c - bar / 2, width: len, height: bar })}
        {/* center lozenge */}
        <div
          style={{
            position: 'absolute',
            left: c - 46,
            top: c - 46,
            width: 92,
            height: 92,
            background: GOLD_LIGHT,
            border: `10px solid ${GOLD}`,
            transform: 'rotate(45deg)',
            display: 'flex',
          }}
        />
        {end(c, 0)}
        {end(c, len)}
        {end(0, c)}
        {end(len, c)}
      </div>
    </div>
  );
}

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 56,
          background: 'radial-gradient(circle at 30% 50%, #0f3460 0%, #16213e 45%, #1a1a2e 100%)',
          color: '#f5f0e8',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 24,
            left: 24,
            right: 24,
            bottom: 24,
            border: `2px solid rgba(212,165,54,0.35)`,
            borderRadius: 24,
            display: 'flex',
          }}
        />
        <Cross />
        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 660 }}>
          <div style={{ fontSize: 92, fontWeight: 800, color: GOLD, lineHeight: 1, whiteSpace: 'nowrap' }}>EOTC Mezmur</div>
          <div style={{ width: 160, height: 6, background: GOLD, borderRadius: 3, margin: '28px 0' }} />
          <div style={{ fontSize: 36, lineHeight: 1.3, color: '#f5f0e8' }}>
            Ethiopian Orthodox Tewahedo Church
          </div>
          <div style={{ fontSize: 28, marginTop: 10, color: 'rgba(245,240,232,0.65)' }}>
            Spiritual Songs · Lyrics in Amharic & English
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
