import React from 'react';

export default function AnnouncementTicker() {
  return (
    <aside 
      className="ticker-wrap" 
      aria-label="Club Announcements" 
      style={{ 
        background: '#0b0e14', 
        borderBottom: '1px solid rgba(226, 238, 255, 0.08)',
        height: '26px',
        width: '100%',
        maxWidth: '100%',
        overflow: 'hidden',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        whiteSpace: 'nowrap',
        zIndex: 10
      }}
    >
      <div 
        className="ticker-track"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          whiteSpace: 'nowrap',
          flexShrink: 0
        }}
      >
        <div className="ticker-item" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0 0.75rem', flexShrink: 0, whiteSpace: 'nowrap' }}>
          <span className="ticker-badge" style={{ background: 'rgba(188, 54, 62, 0.16)', color: '#d6454e', border: '1px solid rgba(188, 54, 62, 0.38)', borderRadius: '3px', padding: '0.05rem 0.35rem', fontSize: '0.58rem', fontWeight: 700, fontFamily: 'monospace' }}>
            INTAKE
          </span>
          <span style={{ fontSize: '0.68rem', color: '#b6c2d4', fontFamily: 'monospace' }}>Winter 2K27 Intakes commencing January 2027 &bull; JMIT Radaur</span>
        </div>
        <span className="ticker-sep" style={{ color: 'rgba(226, 238, 255, 0.2)', margin: '0 0.35rem', flexShrink: 0 }}>&bull;</span>
        <div className="ticker-item" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0 0.75rem', flexShrink: 0, whiteSpace: 'nowrap', fontSize: '0.68rem', color: '#b6c2d4', fontFamily: 'monospace' }}>
          <span>Track 01: Artificial Intelligence &amp; Machine Learning</span>
        </div>
        <span className="ticker-sep" style={{ color: 'rgba(226, 238, 255, 0.2)', margin: '0 0.35rem', flexShrink: 0 }}>&bull;</span>
        <div className="ticker-item" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0 0.75rem', flexShrink: 0, whiteSpace: 'nowrap', fontSize: '0.68rem', color: '#b6c2d4', fontFamily: 'monospace' }}>
          <span>Track 02: Fullstack Systems (MERN &amp; Java 21)</span>
        </div>
        <span className="ticker-sep" style={{ color: 'rgba(226, 238, 255, 0.2)', margin: '0 0.35rem', flexShrink: 0 }}>&bull;</span>
        <div className="ticker-item" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0 0.75rem', flexShrink: 0, whiteSpace: 'nowrap', fontSize: '0.68rem', color: '#b6c2d4', fontFamily: 'monospace' }}>
          <span>Track 03: Technical Data Structures &amp; Algorithms</span>
        </div>
        <span className="ticker-sep" style={{ color: 'rgba(226, 238, 255, 0.2)', margin: '0 0.35rem', flexShrink: 0 }}>&bull;</span>

        {/* Seamless marquee repetition */}
        <div className="ticker-item" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0 0.75rem', flexShrink: 0, whiteSpace: 'nowrap' }}>
          <span className="ticker-badge" style={{ background: 'rgba(188, 54, 62, 0.16)', color: '#d6454e', border: '1px solid rgba(188, 54, 62, 0.38)', borderRadius: '3px', padding: '0.05rem 0.35rem', fontSize: '0.58rem', fontWeight: 700, fontFamily: 'monospace' }}>
            INTAKE
          </span>
          <span style={{ fontSize: '0.68rem', color: '#b6c2d4', fontFamily: 'monospace' }}>Winter 2K27 Intakes commencing January 2027 &bull; JMIT Radaur</span>
        </div>
        <span className="ticker-sep" style={{ color: 'rgba(226, 238, 255, 0.2)', margin: '0 0.35rem', flexShrink: 0 }}>&bull;</span>
        <div className="ticker-item" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0 0.75rem', flexShrink: 0, whiteSpace: 'nowrap', fontSize: '0.68rem', color: '#b6c2d4', fontFamily: 'monospace' }}>
          <span>Track 01: Artificial Intelligence &amp; Machine Learning</span>
        </div>
        <span className="ticker-sep" style={{ color: 'rgba(226, 238, 255, 0.2)', margin: '0 0.35rem', flexShrink: 0 }}>&bull;</span>
        <div className="ticker-item" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0 0.75rem', flexShrink: 0, whiteSpace: 'nowrap', fontSize: '0.68rem', color: '#b6c2d4', fontFamily: 'monospace' }}>
          <span>Track 02: Fullstack Systems (MERN &amp; Java 21)</span>
        </div>
        <span className="ticker-sep" style={{ color: 'rgba(226, 238, 255, 0.2)', margin: '0 0.35rem', flexShrink: 0 }}>&bull;</span>
        <div className="ticker-item" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0 0.75rem', flexShrink: 0, whiteSpace: 'nowrap', fontSize: '0.68rem', color: '#b6c2d4', fontFamily: 'monospace' }}>
          <span>Track 03: Technical Data Structures &amp; Algorithms</span>
        </div>
        <span className="ticker-sep" style={{ color: 'rgba(226, 238, 255, 0.2)', margin: '0 0.35rem', flexShrink: 0 }}>&bull;</span>
      </div>
    </aside>
  );
}
