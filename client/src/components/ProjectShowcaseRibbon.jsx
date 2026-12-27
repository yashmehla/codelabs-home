import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSiteConfig } from '../services/api';

const FALLBACK_PROJECTS = [
  {
    name: 'CodeLABS Portal',
    subtext: 'Recruitment Portal',
    logoUrl: '/assets/logo.png',
    redirectUrl: 'https://apply.thecodelabs.org',
    active: true
  },
  {
    name: 'UniPYQ',
    subtext: 'PYQ Archive',
    logoUrl: '/assets/logo.png',
    redirectUrl: 'https://unipyq.thecodelabs.org',
    active: true
  },
  {
    name: 'Speedtest',
    subtext: 'Network Speed Test',
    logoUrl: '/assets/logo.png',
    redirectUrl: 'https://speed.thecodelabs.org',
    active: true
  },
  {
    name: 'Verify',
    subtext: 'Credential Verify',
    logoUrl: '/assets/logo.png',
    redirectUrl: '/verify',
    active: true
  }
];

function ShowcaseTile({ project }) {
  const href = String(project.redirectUrl || '').trim();
  const isInternal = href.startsWith('/');
  const subtext = String(project.subtext || '').trim();

  const inner = (
    <span className="project-ribbon-item-inner">
      <span className="project-ribbon-logo-box">
        <img
          src={project.logoUrl}
          alt={project.name || subtext || 'CodeLABS Project'}
          loading="lazy"
          decoding="async"
          className="project-ribbon-logo"
        />
      </span>
      {subtext && <span className="project-ribbon-subtext">{subtext}</span>}
    </span>
  );

  if (!href) {
    return <div className="project-ribbon-item">{inner}</div>;
  }

  if (isInternal) {
    return (
      <Link to={href} className="project-ribbon-item" title={project.name || subtext}>
        {inner}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="project-ribbon-item"
      title={project.name || subtext}
    >
      {inner}
    </a>
  );
}

export default function ProjectShowcaseRibbon() {
  const [enabled, setEnabled] = useState(true);
  const [label, setLabel] = useState('ECOSYSTEM & PROJECTS');
  const [projects, setProjects] = useState(FALLBACK_PROJECTS);

  useEffect(() => {
    let mounted = true;
    const load = async (bypass = false) => {
      try {
        const res = await getSiteConfig(bypass);
        if (!mounted || !res?.success || !res.data) return;
        setEnabled(res.data.showcaseEnabled !== false);
        if (typeof res.data.showcaseLabel === 'string') {
          setLabel(res.data.showcaseLabel);
        }
        if (Array.isArray(res.data.showcaseProjects)) {
          setProjects(res.data.showcaseProjects);
        }
      } catch {
        // Keep fallback projects
      }
    };
    load(false);

    const handleUpdated = (e) => {
      if (e?.detail) {
        setEnabled(e.detail.showcaseEnabled !== false);
        if (typeof e.detail.showcaseLabel === 'string') {
          setLabel(e.detail.showcaseLabel);
        }
        if (Array.isArray(e.detail.showcaseProjects)) {
          setProjects(e.detail.showcaseProjects);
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

  const activeProjects = (projects || []).filter((p) => p && p.active !== false && p.logoUrl);
  if (!enabled || activeProjects.length === 0) {
    return null;
  }

  // Repeat enough times so the circular queue is wider than desktop viewports before doubling for seamless -50% scroll
  const minCycleItems = 8;
  const repeatCount = Math.max(1, Math.ceil(minCycleItems / activeProjects.length));
  const baseCycle = Array.from({ length: repeatCount }, () => activeProjects).flat();
  const loopCycle = [...baseCycle, ...baseCycle];
  const durationSeconds = Math.max(22, baseCycle.length * 4.2);

  return (
    <section className="project-ribbon-section" aria-label="CodeLABS Project Showcase">
      <div className="container">
        {label && <div className="project-ribbon-eyebrow">{label}</div>}
      </div>
      <div className="project-ribbon-viewport">
        <div
          className="project-ribbon-track"
          style={{ animationDuration: `${durationSeconds}s` }}
        >
          {loopCycle.map((proj, idx) => (
            <ShowcaseTile key={`${idx}-${proj.name}-${proj.logoUrl}`} project={proj} />
          ))}
        </div>
      </div>
    </section>
  );
}
