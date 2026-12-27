import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSiteConfig } from '../services/api';

function PartnerTile({ partner }) {
  const href = String(partner.redirectUrl || '').trim();
  const isInternal = href.startsWith('/');
  const label = partner.name || 'CodeLABS Partner';

  const inner = (
    <span className="partner-ribbon-logo-box">
      <img
        src={partner.logoUrl}
        alt={label}
        loading="lazy"
        decoding="async"
        className="partner-ribbon-logo"
      />
    </span>
  );

  if (!href) {
    return (
      <div className="partner-ribbon-item" title={label}>
        {inner}
      </div>
    );
  }

  if (isInternal) {
    return (
      <Link to={href} className="partner-ribbon-item" title={label}>
        {inner}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="partner-ribbon-item"
      title={label}
    >
      {inner}
    </a>
  );
}

export default function PartnerShowcaseRibbon() {
  const [enabled, setEnabled] = useState(true);
  const [label, setLabel] = useState('PARTNERS & SUPPORTERS');
  const [partners, setPartners] = useState([]);

  useEffect(() => {
    let mounted = true;
    const load = async (bypass = false) => {
      try {
        const res = await getSiteConfig(bypass);
        if (!mounted || !res?.success || !res.data) return;
        setEnabled(res.data.partnerShowcaseEnabled !== false);
        if (typeof res.data.partnerShowcaseLabel === 'string') {
          setLabel(res.data.partnerShowcaseLabel);
        }
        if (Array.isArray(res.data.partnerProjects)) {
          setPartners(res.data.partnerProjects);
        }
      } catch {
        // Keep silent fallback when unavailable
      }
    };
    load(false);

    const handleUpdated = (e) => {
      if (e?.detail) {
        setEnabled(e.detail.partnerShowcaseEnabled !== false);
        if (typeof e.detail.partnerShowcaseLabel === 'string') {
          setLabel(e.detail.partnerShowcaseLabel);
        }
        if (Array.isArray(e.detail.partnerProjects)) {
          setPartners(e.detail.partnerProjects);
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

  const activePartners = (partners || []).filter((p) => p && p.active !== false && p.logoUrl);
  if (!enabled || activePartners.length === 0) {
    return null;
  }

  const minCycleItems = 8;
  const repeatCount = Math.max(1, Math.ceil(minCycleItems / activePartners.length));
  const baseCycle = Array.from({ length: repeatCount }, () => activePartners).flat();
  const loopCycle = [...baseCycle, ...baseCycle];
  const durationSeconds = Math.max(20, baseCycle.length * 3.8);

  return (
    <section className="partner-ribbon-section" aria-label="CodeLABS Partners">
      <div className="container">
        {label && <div className="partner-ribbon-eyebrow">{label}</div>}
      </div>
      <div className="project-ribbon-viewport">
        <div
          className="project-ribbon-track"
          style={{ animationDuration: `${durationSeconds}s` }}
        >
          {loopCycle.map((partner, idx) => (
            <PartnerTile key={`${idx}-${partner.name}-${partner.logoUrl}`} partner={partner} />
          ))}
        </div>
      </div>
    </section>
  );
}
