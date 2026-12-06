import React, { useEffect, useState, useRef, useId } from 'react';

const ROOF_SELECTOR = [
  '.btn-white',
  '.btn-outline',
  '.claude-btn-email',
  '.claude-btn-google',
  '.claude-action-card',
  '.claude-showcase-panel',
  '.claude-card',
  '.bento-card',
  '.roadmap-step-card',
  '.faq-accordion-list',
  '.claude-cta-card',
  '.domain-spec-block',
  '.event-card-modern',
  '.coming-soon-block',
  '.member-pass-card',
  '.leader-portrait-frame',
  '.quiz-card',
  '.quiz-card-result',
  '.verify-cert-panel',
  '.news-card',
  '.article-header-card'
].join(', ');

function getCornerDrop(xLocal, width, cornerR) {
  const r = Math.min(cornerR, width * 0.45);
  if (r <= 1) return 0;
  if (xLocal < r) {
    const dx = r - xLocal;
    return r - Math.sqrt(Math.max(0, r * r - dx * dx));
  }
  if (xLocal > width - r) {
    const dx = xLocal - (width - r);
    return r - Math.sqrt(Math.max(0, r * r - dx * dx));
  }
  return 0;
}

function buildRoofGeometry(rect, wrapperRect, el) {
  const width = Math.round(rect.width * 10) / 10;
  const height = Math.round(rect.height * 10) / 10;
  const left = Math.round((rect.left - wrapperRect.left) * 10) / 10;
  const top = Math.round((rect.top - wrapperRect.top) * 10) / 10;

  const computed = window.getComputedStyle(el);
  const parsedRadius = parseFloat(computed.borderTopLeftRadius) || 14;
  const cornerR = Math.max(4, Math.min(parsedRadius, height * 0.48, width * 0.28));

  const isButton =
    el.classList.contains('btn-white') ||
    el.classList.contains('btn-outline') ||
    el.classList.contains('claude-btn-email') ||
    el.classList.contains('claude-btn-google');

  const startOffset = isButton ? Math.max(2.5, cornerR * 0.16) : Math.max(2, cornerR * 0.12);
  const clampedStart = Math.min(startOffset, width * 0.14);
  const usableW = width - clampedStart * 2;
  if (usableW <= 12) return null;

  const maxH = isButton ? 6.4 : 9.8;
  const padTop = Math.ceil(maxH + 3);
  const maxDrop = Math.min(cornerR * 0.78, 22);
  const svgH = Math.ceil(padTop + maxDrop + (isButton ? 4 : 14));

  const sampleCount = Math.max(14, Math.min(44, Math.floor(usableW / 12)));
  const phaseA = (left * 0.037 + top * 0.019) % (Math.PI * 2);
  const phaseB = (left * 0.071 + top * 0.043) % (Math.PI * 2);

  const topPts = new Array(sampleCount);
  const botPts = new Array(sampleCount);
  const depths = new Array(sampleCount);

  for (let i = 0; i < sampleCount; i++) {
    const t = i / (sampleCount - 1);
    const xLocal = clampedStart + t * usableW;
    const drop = getCornerDrop(xLocal, width, cornerR);
    const taper = Math.pow(Math.sin(((i + 0.5) / sampleCount) * Math.PI), 0.36);
    const mound =
      0.58 +
      0.24 * Math.sin(t * Math.PI * 3.4 + phaseA) +
      0.18 * Math.cos(t * Math.PI * 6.8 + phaseB);
    const depth = maxH * taper * Math.max(0.36, mound);
    depths[i] = depth;
    topPts[i] = { x: xLocal, y: padTop + drop * 0.78 - depth };
    botPts[i] = { x: xLocal, y: padTop + drop + 1.4 };
  }

  // Build smooth quadratic spline outline matching card/button rounded corners
  let d = `M ${botPts[0].x.toFixed(1)} ${botPts[0].y.toFixed(1)} `;
  d += `Q ${(botPts[0].x - 0.5).toFixed(1)} ${((botPts[0].y + topPts[0].y) * 0.5).toFixed(1)} ${topPts[0].x.toFixed(1)} ${topPts[0].y.toFixed(1)} `;
  for (let i = 1; i < sampleCount; i++) {
    const prev = topPts[i - 1];
    const pt = topPts[i];
    const midX = ((prev.x + pt.x) * 0.5).toFixed(1);
    const midY = ((prev.y + pt.y) * 0.5).toFixed(1);
    d += `Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)} ${midX} ${midY} `;
  }
  const lastTop = topPts[sampleCount - 1];
  const lastBot = botPts[sampleCount - 1];
  d += `Q ${lastTop.x.toFixed(1)} ${lastTop.y.toFixed(1)} ${lastBot.x.toFixed(1)} ${lastBot.y.toFixed(1)} `;
  for (let i = sampleCount - 2; i >= 0; i--) {
    const prev = botPts[i + 1];
    const pt = botPts[i];
    const midX = ((prev.x + pt.x) * 0.5).toFixed(1);
    const midY = ((prev.y + pt.y) * 0.5).toFixed(1);
    d += `Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)} ${midX} ${midY} `;
  }
  d += 'Z';

  let ridgeD = `M ${topPts[0].x.toFixed(1)} ${(topPts[0].y + 0.7).toFixed(1)} `;
  for (let i = 1; i < sampleCount; i++) {
    const prev = topPts[i - 1];
    const pt = topPts[i];
    ridgeD += `Q ${prev.x.toFixed(1)} ${(prev.y + 0.7).toFixed(1)} ${((prev.x + pt.x) * 0.5).toFixed(1)} ${((prev.y + pt.y) * 0.5 + 0.7).toFixed(1)} `;
  }

  const icicles = [];
  if (!isButton) {
    const anchors = [0.14, 0.51, 0.84];
    for (let k = 0; k < anchors.length; k++) {
      const idx = Math.min(sampleCount - 1, Math.max(0, Math.floor(anchors[k] * sampleCount)));
      if (depths[idx] > 2.4) {
        const len = Math.min(9.5, (depths[idx] - 1.8) * 1.55);
        const ax = botPts[idx].x;
        const ay = botPts[idx].y - 0.3;
        const wHalf = 2.1;
        icicles.push(
          `M ${(ax - wHalf).toFixed(1)} ${ay.toFixed(1)} ` +
            `Q ${(ax - wHalf * 0.35).toFixed(1)} ${(ay + len * 0.55).toFixed(1)} ${ax.toFixed(1)} ${(ay + len).toFixed(1)} ` +
            `Q ${(ax + wHalf * 0.35).toFixed(1)} ${(ay + len * 0.55).toFixed(1)} ${(ax + wHalf).toFixed(1)} ${ay.toFixed(1)} Z`
        );
      }
    }
  }

  const revealAttr = el.getAttribute('data-reveal');
  const isRevealed = !el.hasAttribute('data-reveal') || el.classList.contains('is-revealed');

  return {
    left,
    top: top - padTop,
    width,
    height: svgH,
    d,
    ridgeD,
    icicles,
    revealAttr,
    isRevealed
  };
}

/**
 * Hardware-composited document-space roof snow overlay.
 * Placed inside .main-content-wrapper so roof snowdrifts scroll natively at 60/120FPS
 * with zero per-frame layout reads or scroll-listener jitter on mobile.
 */
export default function RoofSnowOverlay({ routeKey = '/' }) {
  const layerRef = useRef(null);
  const [roofs, setRoofs] = useState([]);
  const uid = useId().replace(/:/g, '');
  const snowGradId = `roof-snow-grad-${uid}`;
  const icicleGradId = `roof-icicle-grad-${uid}`;

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || !layer.parentElement) return undefined;
    const wrapper = layer.parentElement;

    let timerId = null;
    let rafId = null;

    const measure = () => {
      timerId = null;
      rafId = null;
      if (!wrapper.isConnected) return;
      const wrapperRect = wrapper.getBoundingClientRect();
      const nodes = Array.from(wrapper.querySelectorAll(ROOF_SELECTOR));
      const next = [];

      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        if (
          el.closest(
            'header, nav, .navbar-modern, .mobile-menu-overlay, [aria-hidden="true"], .bento-visual-box, .pipeline-card, .showcase-runtime-card'
          )
        ) {
          continue;
        }
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;

        const r = el.getBoundingClientRect();
        if (r.width <= 60 || r.height <= 20) continue;

        const geom = buildRoofGeometry(r, wrapperRect, el);
        if (geom) next.push(geom);
      }

      setRoofs(next);
    };

    const scheduleRafMeasure = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(measure);
    };

    const scheduleMeasure = (delay = 30) => {
      if (timerId) window.clearTimeout(timerId);
      timerId = window.setTimeout(measure, delay);
    };

    // Measure initially, after fonts settle, and immediately via rAF on viewport/wrapper changes
    measure();
    const t2 = window.setTimeout(measure, 360);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => scheduleRafMeasure());
    }

    let lastWrapperWidth = wrapper.clientWidth;
    let lastWrapperHeight = wrapper.scrollHeight;

    const ro = new ResizeObserver(() => {
      const w = wrapper.clientWidth;
      const h = wrapper.scrollHeight;
      if (Math.abs(w - lastWrapperWidth) > 1 || Math.abs(h - lastWrapperHeight) > 4) {
        lastWrapperWidth = w;
        lastWrapperHeight = h;
        scheduleRafMeasure();
      }
    });
    ro.observe(wrapper);

    const mo = new MutationObserver((mutations) => {
      let relevant = false;
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        if (m.target === layer || layer.contains(m.target)) continue;
        if (m.type === 'childList') {
          relevant = true;
          break;
        }
        if (m.type === 'attributes' && m.target.hasAttribute && m.target.hasAttribute('data-reveal')) {
          relevant = true;
          break;
        }
      }
      if (relevant) scheduleMeasure(25);
    });
    mo.observe(wrapper, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    });

    const handleResize = () => scheduleRafMeasure();
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      if (timerId) window.clearTimeout(timerId);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(t2);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [routeKey]);

  return (
    <div ref={layerRef} className="winter-roof-layer" aria-hidden="true">
      <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
        <defs>
          <linearGradient id={snowGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#ebf5ff" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#b0d2f2" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id={icicleGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.16" />
          </linearGradient>
        </defs>
      </svg>

      {roofs.map((roof, idx) => (
        <svg
          key={idx}
          viewBox={`0 0 ${roof.width} ${roof.height}`}
          className={`winter-roof-svg ${roof.isRevealed ? 'is-revealed' : ''}`}
          style={{
            left: `${roof.left}px`,
            top: `${roof.top}px`,
            width: `${roof.width}px`,
            height: `${roof.height}px`
          }}
        >
          <path
            d={roof.d}
            fill={`url(#${snowGradId})`}
            stroke="rgba(6, 11, 20, 0.34)"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d={roof.ridgeD} fill="none" stroke="rgba(255, 255, 255, 0.76)" strokeWidth="1" />
          {roof.icicles.map((icD, j) => (
            <path key={j} d={icD} fill={`url(#${icicleGradId})`} />
          ))}
        </svg>
      ))}
    </div>
  );
}
