import React, { useState, useEffect } from 'react';
import CodeLabsBarcodeLogo from './CodeLabsBarcodeLogo';

const SESSION_PRELOADER_KEY = 'codelabs_winter_preloader_seen';

/**
 * First-visit-only animated SVG preloader using the CodeLABS Crimson Barcode SVG logo.
 * Plays once per browser session (not across page navigations) and smoothly reveals the site.
 */
export default function Preloader() {
  const [phase, setPhase] = useState(() => {
    try {
      if (typeof window === 'undefined') return 'done';
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done';
      return sessionStorage.getItem(SESSION_PRELOADER_KEY) === '1' ? 'done' : 'active';
    } catch {
      return 'done';
    }
  });

  useEffect(() => {
    if (phase !== 'active') return;

    try {
      sessionStorage.setItem(SESSION_PRELOADER_KEY, '1');
    } catch {
      // ignore storage errors
    }

    const exitTimer = window.setTimeout(() => {
      setPhase('exiting');
    }, 2050);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, 2550);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      className={`codelabs-preloader ${phase === 'exiting' ? 'is-exiting' : ''}`}
      role="status"
      aria-label="Loading CodeLABS"
      onClick={() => setPhase('exiting')}
    >
      <div className="preloader-frost-ambient" aria-hidden="true" />

      <div className="preloader-stage">
        <div className="preloader-logo-frame">
          <CodeLabsBarcodeLogo animated={true} className="preloader-svg-logo" />
        </div>
      </div>
    </div>
  );
}
