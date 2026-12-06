import React, { useEffect, useRef } from 'react';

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
  '.quiz-card',
  '.quiz-card-result',
  '.verify-cert-panel',
  '.news-card',
  '.article-header-card'
].join(', ');

/**
 * CrimsonFrostWinterBackdrop (exported as CyberLaserCanvas)
 * GPU- & battery-optimized winter atmosphere:
 * 1. Event-driven canvas sizing + DPR capping (1.35x mobile / 1.75x desktop)
 * 2. Cached roof bounding rects (re-queried only on scroll/resize/DOM mutations) & zero shadowBlur
 * 3. Automatic pause via Page Visibility API when tab is inactive
 */
export default function CyberLaserCanvas({ routeKey = '/' }) {
  const bgCanvasRef = useRef(null);
  const fgCanvasRef = useRef(null);
  const refreshRoofsRef = useRef(() => {});

  useEffect(() => {
    refreshRoofsRef.current();
  }, [routeKey]);

  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    if (!bgCanvas || !fgCanvas) return;

    const bgCtx = bgCanvas.getContext('2d');
    const fgCtx = fgCanvas.getContext('2d');
    if (!bgCtx || !fgCtx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseQuery = window.matchMedia('(pointer: coarse)');
    let prefersReducedMotion = motionQuery.matches;
    let isTouchDevice = coarseQuery.matches;

    let animationFrameId = null;
    let bgWidth = 0;
    let bgHeight = 0;
    let fgWidth = 0;
    let fgHeight = 0;
    let cachedFgLeft = 0;
    let cachedFgTop = 0;
    let bgFlakes = [];
    let fgFlakes = [];
    let puffParticles = [];
    const roofMap = new WeakMap();
    let roofElements = [];

    // Mark layout dirty on scroll/resize/click so static idle frames do ZERO DOM layout reads
    let rectRefreshFrames = 4;

    const pointer = { x: -9999, y: -9999, active: false };
    let lastScrollY = window.scrollY;
    let scrollWind = 0;

    const getCornerDrop = (xLocal, width, cornerR) => {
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
    };

    const createRoofState = (el) => {
      const rect = el.getBoundingClientRect();
      const computed = window.getComputedStyle(el);
      const parsedRadius = parseFloat(computed.borderTopLeftRadius) || 14;
      const cornerR = Math.max(4, Math.min(parsedRadius, rect.height * 0.48, rect.width * 0.28));

      const isButton =
        el.classList.contains('btn-white') ||
        el.classList.contains('btn-outline') ||
        el.classList.contains('claude-btn-email') ||
        el.classList.contains('claude-btn-google');

      const startOffset = isButton ? Math.max(2.5, cornerR * 0.16) : Math.max(2, cornerR * 0.12);
      const usableW = Math.max(24, rect.width - startOffset * 2);
      const binCount = Math.max(16, Math.min(80, Math.floor(usableW / 6)));
      const bins = new Float32Array(binCount);
      const targetBins = new Float32Array(binCount);
      const maxH = isButton ? 6.4 : 10.0;

      const phaseA = (rect.left * 0.037 + rect.top * 0.019) % (Math.PI * 2);
      const phaseB = (rect.left * 0.071 + rect.top * 0.043) % (Math.PI * 2);

      for (let i = 0; i < binCount; i++) {
        const t = (i + 0.5) / binCount;
        const cornerTaper = Math.pow(Math.sin(t * Math.PI), 0.36);
        const mound =
          0.58 +
          0.24 * Math.sin(t * Math.PI * 3.4 + phaseA) +
          0.18 * Math.cos(t * Math.PI * 6.8 + phaseB);
        const target = maxH * cornerTaper * Math.max(0.35, mound);
        targetBins[i] = target;
        bins[i] = target * 0.78;
      }

      const icicles = isButton
        ? []
        : [
            { pos: 0.12 + Math.random() * 0.08, maxLen: 6.5 + Math.random() * 4.2, width: 2.2 },
            { pos: 0.45 + Math.random() * 0.14, maxLen: 5.5 + Math.random() * 4.0, width: 2.0 },
            { pos: 0.8 + Math.random() * 0.08, maxLen: 7.0 + Math.random() * 4.2, width: 2.3 }
          ];

      // Pre-allocate roof-local gradients once to avoid 60FPS GC pressure on mobile
      const snowGrad = fgCtx.createLinearGradient(0, -maxH, 0, Math.min(cornerR * 0.65, 16) + 2);
      snowGrad.addColorStop(0, '#ffffff');
      snowGrad.addColorStop(0.55, 'rgba(235, 245, 255, 0.96)');
      snowGrad.addColorStop(1, 'rgba(176, 210, 242, 0.88)');

      const icicleGrad = fgCtx.createLinearGradient(0, 0, 0, 10);
      icicleGrad.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
      icicleGrad.addColorStop(1, 'rgba(186, 230, 253, 0.16)');

      return {
        isButton,
        cornerR,
        startOffset,
        maxHeight: maxH,
        bins,
        targetBins,
        icicles,
        snowGrad,
        icicleGrad,
        cachedRect: rect,
        isRevealedSettled: !el.hasAttribute('data-reveal') || el.classList.contains('is-revealed')
      };
    };

    const collectRoofs = () => {
      const nodes = Array.from(document.querySelectorAll(ROOF_SELECTOR));
      roofElements = nodes.filter((el) => {
        if (
          el.closest(
            'header, nav, .navbar-modern, .mobile-menu-overlay, [aria-hidden="true"], .bento-visual-box, .pipeline-card, .showcase-runtime-card'
          )
        ) {
          return false;
        }
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') {
          return false;
        }
        const r = el.getBoundingClientRect();
        return r.width > 60 && r.height > 20;
      });
      roofElements.forEach((el) => {
        if (!roofMap.has(el)) {
          roofMap.set(el, createRoofState(el));
        } else {
          const st = roofMap.get(el);
          st.cachedRect = el.getBoundingClientRect();
        }
      });
      rectRefreshFrames = Math.max(rectRefreshFrames, 6);
    };

    refreshRoofsRef.current = () => {
      window.setTimeout(collectRoofs, 80);
      window.setTimeout(collectRoofs, 450);
    };

    const createSnowFlakes = (w, h) => {
      const mobile = w < 640 || isTouchDevice;
      const bgCount = mobile ? 22 : w < 1024 ? 42 : 58;
      const fgCount = mobile ? 18 : w < 1024 ? 32 : 46;

      bgFlakes = Array.from({ length: bgCount }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        radius: 0.85 + (i % 3) * 0.45 + Math.random() * 0.4,
        speedY: 0.28 + Math.random() * 0.42,
        swayAmp: 0.22 + Math.random() * 0.35,
        swayFreq: 0.008 + Math.random() * 0.01,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.16 + Math.random() * 0.2
      }));

      fgFlakes = Array.from({ length: fgCount }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: 0,
        vy: 0,
        radius: 1.45 + Math.random() * 1.45,
        speedY: 0.65 + Math.random() * 0.72,
        swayAmp: 0.3 + Math.random() * 0.45,
        swayFreq: 0.01 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.018,
        alpha: 0.42 + Math.random() * 0.32,
        isCrystal: i % 5 === 0,
        isCrimsonTint: i % 17 === 0
      }));
    };

    const syncCanvasSizes = () => {
      const vw = window.innerWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, vw < 768 || isTouchDevice ? 1.35 : 1.75);
      const bgRect = bgCanvas.getBoundingClientRect();
      const fgRect = fgCanvas.getBoundingClientRect();
      cachedFgLeft = fgRect.left;
      cachedFgTop = fgRect.top;

      let changed = false;

      if (bgRect.width > 0 && bgRect.height > 0) {
        const bw = Math.round(bgRect.width * dpr);
        const bh = Math.round(bgRect.height * dpr);
        if (bgCanvas.width !== bw || bgCanvas.height !== bh) {
          bgCanvas.width = bw;
          bgCanvas.height = bh;
          bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          bgWidth = bgRect.width;
          bgHeight = bgRect.height;
          changed = true;
        }
      }

      if (fgRect.width > 0 && fgRect.height > 0) {
        const fw = Math.round(fgRect.width * dpr);
        const fh = Math.round(fgRect.height * dpr);
        if (fgCanvas.width !== fw || fgCanvas.height !== fh) {
          fgCanvas.width = fw;
          fgCanvas.height = fh;
          fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          fgWidth = fgRect.width;
          fgHeight = fgRect.height;
          changed = true;
        }
      }

      if (changed) {
        createSnowFlakes(fgWidth || vw, fgHeight || window.innerHeight);
        collectRoofs();
      }
      rectRefreshFrames = Math.max(rectRefreshFrames, 4);
    };

    const spawnPuff = (x, y, count = 2, burst = false) => {
      if (prefersReducedMotion || puffParticles.length > 90) return;
      for (let i = 0; i < count; i++) {
        puffParticles.push({
          x: x + (Math.random() - 0.5) * (burst ? 22 : 10),
          y: y - Math.random() * 3,
          vx: (Math.random() - 0.5) * (burst ? 2.2 : 1.2),
          vy: -(0.6 + Math.random() * (burst ? 1.7 : 1.0)),
          radius: 1.1 + Math.random() * 1.35,
          life: 1,
          decay: 0.025 + Math.random() * 0.018
        });
      }
    };

    const drawCrystal = (ctx, x, y, r, rot, alpha, crimsonTint) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = crimsonTint
        ? `rgba(244, 166, 171, ${alpha})`
        : `rgba(232, 244, 255, ${alpha})`;
      ctx.lineWidth = 0.85;
      for (let i = 0; i < 3; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(-r * 1.4, 0);
        ctx.lineTo(r * 1.4, 0);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawRoofSnow = (ctx, localLeft, localTop, width, height, state, alphaScale = 1) => {
      const { bins, startOffset, cornerR, icicles, snowGrad, icicleGrad } = state;
      const n = bins.length;
      const r = Math.min(cornerR, height * 0.48, width * 0.28);
      const clampedStart = Math.min(startOffset, width * 0.14);
      const usableW = width - clampedStart * 2;
      if (usableW <= 12) return;

      const topPoints = new Array(n);
      const bottomPoints = new Array(n);

      for (let i = 0; i < n; i++) {
        const xLocal = clampedStart + (i / (n - 1)) * usableW;
        const drop = getCornerDrop(xLocal, width, r);
        bottomPoints[i] = { x: xLocal, y: drop + 1.4 };
        topPoints[i] = { x: xLocal, y: drop * 0.78 - bins[i] };
      }

      ctx.save();
      ctx.translate(localLeft, localTop);
      ctx.globalAlpha = alphaScale < 1 ? Math.max(0, alphaScale) : 1;

      ctx.beginPath();
      ctx.moveTo(bottomPoints[0].x, bottomPoints[0].y);

      for (let i = 0; i < n; i++) {
        const pt = topPoints[i];
        if (i === 0) {
          ctx.quadraticCurveTo(bottomPoints[0].x - 0.5, (bottomPoints[0].y + pt.y) * 0.5, pt.x, pt.y);
        } else {
          const prev = topPoints[i - 1];
          ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + pt.x) * 0.5, (prev.y + pt.y) * 0.5);
        }
      }
      const lastTop = topPoints[n - 1];
      const lastBot = bottomPoints[n - 1];
      ctx.quadraticCurveTo(lastTop.x, lastTop.y, lastBot.x, lastBot.y);

      for (let i = n - 2; i >= 0; i--) {
        const pt = bottomPoints[i];
        const prev = bottomPoints[i + 1];
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + pt.x) * 0.5, (prev.y + pt.y) * 0.5);
      }
      ctx.closePath();

      // Lightweight crisp depth outline replaces heavy per-frame software shadowBlur
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = 'rgba(6, 11, 20, 0.34)';
      ctx.stroke();

      ctx.fillStyle = snowGrad;
      ctx.fill();

      // Specular glossy highlight along upper snow ridge
      ctx.beginPath();
      ctx.moveTo(topPoints[0].x, topPoints[0].y + 0.7);
      for (let i = 1; i < n; i++) {
        const prev = topPoints[i - 1];
        const pt = topPoints[i];
        ctx.quadraticCurveTo(prev.x, prev.y + 0.7, (prev.x + pt.x) * 0.5, (prev.y + pt.y) * 0.5 + 0.7);
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.74)';
      ctx.lineWidth = 1.05;
      ctx.stroke();

      if (icicles.length > 0) {
        for (let k = 0; k < icicles.length; k++) {
          const ic = icicles[k];
          const binIdx = Math.min(n - 1, Math.max(0, Math.floor(ic.pos * n)));
          const localDepth = bins[binIdx];
          if (localDepth > 2.4) {
            const len = Math.min(ic.maxLen, (localDepth - 1.8) * 1.65);
            const anchor = bottomPoints[binIdx];
            const wHalf = ic.width || 2.1;
            ctx.save();
            ctx.translate(anchor.x, anchor.y - 0.3);
            ctx.beginPath();
            ctx.moveTo(-wHalf, 0);
            ctx.quadraticCurveTo(-wHalf * 0.35, len * 0.55, 0, len);
            ctx.quadraticCurveTo(wHalf * 0.35, len * 0.55, wHalf, 0);
            ctx.closePath();
            ctx.fillStyle = icicleGrad;
            ctx.fill();
            ctx.restore();
          }
        }
      }

      ctx.restore();
    };

    let tick = 0;
    let cursorAura = null;

    const renderFrame = () => {
      if (document.hidden) {
        animationFrameId = null;
        return;
      }

      tick += 1;
      scrollWind *= 0.88;

      const w = fgWidth || window.innerWidth;
      const h = fgHeight || window.innerHeight;
      if (!w || !h) {
        animationFrameId = window.requestAnimationFrame(renderFrame);
        return;
      }

      bgCtx.clearRect(0, 0, bgWidth || w, bgHeight || h);
      fgCtx.clearRect(0, 0, w, h);

      const px = pointer.x - cachedFgLeft;
      const py = pointer.y - cachedFgTop;

      if (!isTouchDevice && pointer.active && !prefersReducedMotion) {
        if (!cursorAura) {
          cursorAura = bgCtx.createRadialGradient(0, 0, 0, 0, 0, 165);
          cursorAura.addColorStop(0, 'rgba(188, 54, 62, 0.055)');
          cursorAura.addColorStop(0.45, 'rgba(186, 230, 253, 0.03)');
          cursorAura.addColorStop(1, 'rgba(10, 13, 19, 0)');
        }
        bgCtx.save();
        bgCtx.translate(px, py);
        bgCtx.fillStyle = cursorAura;
        bgCtx.fillRect(-165, -165, 330, 330);
        bgCtx.restore();
      }

      // 1. Background distant snowflakes
      for (let i = 0; i < bgFlakes.length; i++) {
        const f = bgFlakes[i];
        if (!prefersReducedMotion) {
          f.y += f.speedY;
          f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp + 0.14 + scrollWind * 0.25;
          if (f.y > h + 8) {
            f.y = -8;
            f.x = Math.random() * w;
          }
          if (f.x > w + 8) f.x = -8;
          if (f.x < -8) f.x = w + 8;
        }
        bgCtx.beginPath();
        bgCtx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        bgCtx.fillStyle = `rgba(230, 242, 255, ${f.alpha})`;
        bgCtx.fill();
      }

      // 2. Refresh rects only while actively scrolling/mutating DOM
      const shouldMeasureRects = rectRefreshFrames > 0;
      if (rectRefreshFrames > 0) rectRefreshFrames -= 1;

      const visibleRoofs = [];
      for (let i = 0; i < roofElements.length; i++) {
        const el = roofElements[i];
        if (!el.isConnected) continue;
        const state = roofMap.get(el);
        if (!state) continue;

        let elOpacity = 1;
        if (!state.isRevealedSettled) {
          const op = parseFloat(window.getComputedStyle(el).opacity);
          if (op < 0.08) continue;
          elOpacity = op;
          if (el.classList.contains('is-revealed') && op >= 0.99) {
            state.isRevealedSettled = true;
          }
        }

        const rect = shouldMeasureRects ? (state.cachedRect = el.getBoundingClientRect()) : state.cachedRect;
        if (!rect || rect.width <= 60) continue;

        const localTop = rect.top - cachedFgTop;
        const localLeft = rect.left - cachedFgLeft;
        if (localTop >= 88 && localTop <= h + 10) {
          visibleRoofs.push({ rect, localLeft, localTop, state, elOpacity });
        }
      }

      // 3. Persistent sculpted snowdrifts with hover puff interaction on fine pointers
      for (let r = 0; r < visibleRoofs.length; r++) {
        const { rect, localLeft, localTop, state, elOpacity } = visibleRoofs[r];
        const { bins, targetBins, startOffset } = state;
        const n = bins.length;
        const clampedStart = Math.min(startOffset, rect.width * 0.14);
        const startX = localLeft + clampedStart;
        const usableW = rect.width - clampedStart * 2;

        const isHovered =
          !isTouchDevice &&
          pointer.active &&
          px >= localLeft &&
          px <= localLeft + rect.width &&
          py >= localTop - 12 &&
          py <= localTop + rect.height;

        if (isHovered && !prefersReducedMotion) {
          const rel = (px - startX) / Math.max(1, usableW);
          const centerBin = Math.floor(rel * n);
          const puffRadius = state.isButton ? Math.min(n, 10) : 6;
          for (let b = Math.max(0, centerBin - puffRadius); b <= Math.min(n - 1, centerBin + puffRadius); b++) {
            const dist = Math.abs(b - centerBin) / Math.max(1, puffRadius);
            const floorHeight = targetBins[b] * (0.64 + dist * 0.24);
            if (bins[b] > floorHeight + 0.15 && Math.random() < 0.08) {
              const bx = startX + (b / (n - 1)) * usableW;
              const drop = getCornerDrop(clampedStart + (b / (n - 1)) * usableW, rect.width, state.cornerR);
              spawnPuff(bx, localTop + drop, 1, false);
            }
            bins[b] = Math.max(floorHeight, bins[b] - 0.14 * (1 - dist));
          }
        } else if (!prefersReducedMotion && tick % 4 === 0) {
          for (let b = 0; b < n; b++) {
            const prev = bins[b > 0 ? b - 1 : b];
            const next = bins[b < n - 1 ? b + 1 : b];
            const smoothed = prev * 0.12 + bins[b] * 0.76 + next * 0.12;
            const target = targetBins[b];
            bins[b] = smoothed + (target - smoothed) * 0.055;
          }
        }

        drawRoofSnow(fgCtx, localLeft, localTop, rect.width, rect.height, state, elOpacity);
      }

      // 4. Foreground flakes + physical roof landing collision
      for (let i = 0; i < fgFlakes.length; i++) {
        const f = fgFlakes[i];
        const prevY = f.y;

        if (!prefersReducedMotion) {
          if (!isTouchDevice && pointer.active) {
            const dx = f.x - px;
            const dy = f.y - py;
            const distSq = dx * dx + dy * dy;
            if (distSq < 10000 && distSq > 1) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / 100) * 0.55;
              f.vx += (dx / dist) * force;
              f.vy += (dy / dist) * force * 0.4;
            }
          }

          f.vx *= 0.94;
          f.vy *= 0.94;
          f.y += f.speedY + f.vy;
          f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp + 0.18 + scrollWind * 0.45 + f.vx;
          f.rot += f.rotSpeed;

          let landed = false;
          for (let r = 0; r < visibleRoofs.length; r++) {
            const { rect, localLeft, localTop, state } = visibleRoofs[r];
            const clampedStart = Math.min(state.startOffset, rect.width * 0.14);
            const startX = localLeft + clampedStart;
            const endX = localLeft + rect.width - clampedStart;
            if (f.x >= startX && f.x <= endX) {
              const drop = getCornerDrop(f.x - localLeft, rect.width, state.cornerR);
              const hitY = localTop + drop;
              if (prevY <= hitY + 2 && f.y >= hitY - 1.5) {
                const idx = Math.min(
                  state.bins.length - 1,
                  Math.max(0, Math.floor(((f.x - startX) / Math.max(1, endX - startX)) * state.bins.length))
                );
                const cap = Math.min(state.maxHeight * 1.08, state.targetBins[idx] * 1.18);
                if (state.bins[idx] < cap) {
                  state.bins[idx] = Math.min(cap, state.bins[idx] + 0.72);
                  if (idx > 0) state.bins[idx - 1] = Math.min(cap, state.bins[idx - 1] + 0.3);
                  if (idx < state.bins.length - 1) state.bins[idx + 1] = Math.min(cap, state.bins[idx + 1] + 0.3);
                  landed = true;
                  break;
                }
              }
            }
          }

          if (landed || f.y > h + 10) {
            f.y = -10;
            f.x = Math.random() * w;
            f.vx = 0;
            f.vy = 0;
          }
          if (f.x > w + 10) f.x = -10;
          if (f.x < -10) f.x = w + 10;
        }

        if (f.isCrystal) {
          drawCrystal(fgCtx, f.x, f.y, f.radius, f.rot, f.alpha, f.isCrimsonTint);
        } else {
          fgCtx.beginPath();
          fgCtx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          fgCtx.fillStyle = f.isCrimsonTint
            ? `rgba(244, 178, 182, ${f.alpha * 0.85})`
            : `rgba(240, 248, 255, ${f.alpha})`;
          fgCtx.fill();
        }
      }

      // 5. Snow puff particles scattered off roofs on hover/tap
      for (let p = puffParticles.length - 1; p >= 0; p--) {
        const pt = puffParticles[p];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.055;
        pt.life -= pt.decay;
        if (pt.life <= 0) {
          puffParticles.splice(p, 1);
          continue;
        }
        fgCtx.beginPath();
        fgCtx.arc(pt.x, pt.y, pt.radius * pt.life, 0, Math.PI * 2);
        fgCtx.fillStyle = `rgba(240, 248, 255, ${pt.life * 0.8})`;
        fgCtx.fill();
      }

      animationFrameId = window.requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (!animationFrameId && !document.hidden) {
        animationFrameId = window.requestAnimationFrame(renderFrame);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden && animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      } else if (!document.hidden) {
        rectRefreshFrames = Math.max(rectRefreshFrames, 4);
        startLoop();
      }
    };

    const handlePointerMove = (e) => {
      if (isTouchDevice) return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handlePointerDown = (e) => {
      rectRefreshFrames = Math.max(rectRefreshFrames, 18);
      const roof = e.target && e.target.closest ? e.target.closest(ROOF_SELECTOR) : null;
      if (roof) {
        const state = roofMap.get(roof);
        if (state) {
          const rect = (state.cachedRect = roof.getBoundingClientRect());
          spawnPuff(e.clientX - cachedFgLeft, rect.top - cachedFgTop, isTouchDevice ? 5 : 8, true);
          for (let b = 0; b < state.bins.length; b++) {
            state.bins[b] = Math.max(state.targetBins[b] * 0.58, state.bins[b] * 0.74);
          }
        }
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handleScroll = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      scrollWind = Math.max(-5, Math.min(5, dy * 0.12));
      rectRefreshFrames = Math.max(rectRefreshFrames, 24);
    };

    const handleMotionChange = (e) => {
      prefersReducedMotion = e.matches;
    };

    const handleCoarseChange = (e) => {
      isTouchDevice = e.matches;
      syncCanvasSizes();
    };

    const domObserver = new MutationObserver(() => {
      collectRoofs();
    });
    const mainEl = document.querySelector('.main-content-wrapper');
    if (mainEl) {
      domObserver.observe(mainEl, { childList: true, subtree: true });
    }

    const resizeObserver = new ResizeObserver(() => {
      syncCanvasSizes();
    });
    resizeObserver.observe(fgCanvas);

    syncCanvasSizes();
    startLoop();

    window.addEventListener('resize', syncCanvasSizes, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    if (motionQuery.addEventListener) motionQuery.addEventListener('change', handleMotionChange);
    if (coarseQuery.addEventListener) coarseQuery.addEventListener('change', handleCoarseChange);

    return () => {
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
      domObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('resize', syncCanvasSizes);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (motionQuery.removeEventListener) motionQuery.removeEventListener('change', handleMotionChange);
      if (coarseQuery.removeEventListener) coarseQuery.removeEventListener('change', handleCoarseChange);
    };
  }, []);

  return (
    <>
      <div
        id="hypnotic-canvas"
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          background: 'linear-gradient(180deg, #0a0d13 0%, #0d121c 58%, #070a0f 100%)',
          pointerEvents: 'none',
          zIndex: 0,
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-16%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '92vw',
            maxWidth: '1260px',
            height: '62vh',
            background:
              'radial-gradient(ellipse at center, rgba(188, 54, 62, 0.14) 0%, rgba(204, 120, 92, 0.05) 34%, rgba(186, 230, 253, 0.06) 54%, rgba(10, 13, 19, 0) 76%)',
            filter: 'blur(54px)',
            pointerEvents: 'none'
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '34%',
            right: '-10%',
            width: '50vw',
            maxWidth: '650px',
            height: '50vh',
            background:
              'radial-gradient(circle, rgba(186, 230, 253, 0.06) 0%, rgba(188, 54, 62, 0.04) 45%, rgba(10, 13, 19, 0) 72%)',
            filter: 'blur(62px)',
            pointerEvents: 'none'
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundImage: 'radial-gradient(rgba(226, 238, 255, 0.06) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
            opacity: 0.65,
            maskImage: 'linear-gradient(to bottom, black 35%, transparent 95%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 35%, transparent 95%)',
            pointerEvents: 'none'
          }}
        />
        <canvas
          ref={bgCanvasRef}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none'
          }}
        />
      </div>

      <canvas
        ref={fgCanvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 50
        }}
      />
    </>
  );
}
