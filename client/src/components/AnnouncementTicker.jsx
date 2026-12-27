import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSiteConfig } from '../services/api';

const FALLBACK_ITEMS = [
  {
    badge: 'INTAKE',
    text: 'Winter 2K27 Intakes commencing January 2027 • JMIT Radaur',
    link: '',
    active: true
  },
  {
    badge: '',
    text: 'Track 01: Artificial Intelligence & Machine Learning',
    link: '/domains#domain-ai',
    active: true
  },
  {
    badge: '',
    text: 'Track 02: Fullstack Systems (MERN & Java 21)',
    link: '/domains#domain-dev',
    active: true
  },
  {
    badge: '',
    text: 'Track 03: Technical Data Structures & Algorithms',
    link: '/domains#domain-dsa',
    active: true
  }
];

function TickerItemContent({ item }) {
  return (
    <>
      {item.badge && (
        <span
          className="ticker-badge"
          style={{
            background: 'rgba(188, 54, 62, 0.16)',
            color: '#d6454e',
            border: '1px solid rgba(188, 54, 62, 0.38)',
            borderRadius: '3px',
            padding: '0.05rem 0.35rem',
            fontSize: '0.58rem',
            fontWeight: 700,
            fontFamily: 'monospace'
          }}
        >
          {item.badge}
        </span>
      )}
      <span style={{ fontSize: '0.68rem', color: '#b6c2d4', fontFamily: 'monospace' }}>
        {item.text}
      </span>
    </>
  );
}

export default function AnnouncementTicker() {
  const [enabled, setEnabled] = useState(true);
  const [items, setItems] = useState(FALLBACK_ITEMS);

  useEffect(() => {
    let mounted = true;
    const load = async (bypass = false) => {
      try {
        const res = await getSiteConfig(bypass);
        if (!mounted || !res?.success || !res.data) return;
        setEnabled(res.data.tickerEnabled !== false);
        if (Array.isArray(res.data.tickerItems)) {
          setItems(res.data.tickerItems);
        }
      } catch {
        // Keep fallback items on network error
      }
    };
    load(false);

    const handleUpdated = (e) => {
      if (e?.detail) {
        setEnabled(e.detail.tickerEnabled !== false);
        if (Array.isArray(e.detail.tickerItems)) {
          setItems(e.detail.tickerItems);
        }
      } else {
        load(true);
      }
    };
    window.addEventListener('codelabs:site-config-updated', handleUpdated);
    return () => {
      mounted = false;
      window.removeEventListener('codelabs:site-config-updated', handleUpdated);
    };
  }, []);

  const activeItems = (items || []).filter((item) => item && item.active !== false && item.text);
  if (!enabled || activeItems.length === 0) {
    return null;
  }

  // Ensure enough base items so even 1-2 announcements fill wide screens before looping
  const repeatCount = activeItems.length <= 2 ? 4 : activeItems.length <= 4 ? 2 : 1;
  const baseSequence = Array.from({ length: repeatCount }, () => activeItems).flat();
  const loopSequence = [...baseSequence, ...baseSequence];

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
        {loopSequence.map((item, idx) => {
          const link = String(item.link || '').trim();
          const isInternal = link.startsWith('/');
          return (
            <React.Fragment key={`${idx}-${item.text}`}>
              {link ? (
                isInternal ? (
                  <Link
                    to={link}
                    className="ticker-item"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0 0.75rem',
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                      textDecoration: 'none'
                    }}
                  >
                    <TickerItemContent item={item} />
                  </Link>
                ) : (
                  <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ticker-item"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0 0.75rem',
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                      textDecoration: 'none'
                    }}
                  >
                    <TickerItemContent item={item} />
                  </a>
                )
              ) : (
                <div
                  className="ticker-item"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0 0.75rem',
                    flexShrink: 0,
                    whiteSpace: 'nowrap'
                  }}
                >
                  <TickerItemContent item={item} />
                </div>
              )}
              <span
                className="ticker-sep"
                style={{ color: 'rgba(226, 238, 255, 0.2)', margin: '0 0.35rem', flexShrink: 0 }}
              >
                &bull;
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </aside>
  );
}
