/**
 * Lightweight 60FPS UI Effects:
 * 1. Cursor-tracking frosted spotlight (--spot-x / --spot-y) on .spotlight-surface elements
 * 2. Scroll-triggered reveal animations ([data-reveal]) on route changes
 * 3. Smooth scroll progress indicator (--scroll-progress) for navbar beam
 */

export function initPointerSpotlight() {
  if (typeof window === 'undefined') return () => {};
  const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchOnly = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (motionReduced || isTouchOnly) return () => {};

  let activeEl = null;
  let rafId = null;
  let lastX = 0;
  let lastY = 0;

  const updateSpot = () => {
    rafId = null;
    if (!activeEl) return;
    const rect = activeEl.getBoundingClientRect();
    activeEl.style.setProperty('--spot-x', `${lastX - rect.left}px`);
    activeEl.style.setProperty('--spot-y', `${lastY - rect.top}px`);
  };

  const handlePointerMove = (e) => {
    const target = e.target && e.target.closest ? e.target.closest('.spotlight-surface') : null;
    if (activeEl && activeEl !== target) {
      activeEl.classList.remove('is-spot-active');
    }
    activeEl = target;
    if (!activeEl) return;

    activeEl.classList.add('is-spot-active');
    lastX = e.clientX;
    lastY = e.clientY;
    if (!rafId) {
      rafId = window.requestAnimationFrame(updateSpot);
    }
  };

  const handlePointerLeave = () => {
    if (activeEl) {
      activeEl.classList.remove('is-spot-active');
      activeEl = null;
    }
  };

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  document.addEventListener('mouseleave', handlePointerLeave);

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', handlePointerMove);
    document.removeEventListener('mouseleave', handlePointerLeave);
  };
}

export function initScrollReveals() {
  if (typeof window === 'undefined') return () => {};
  const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fallbackTimerIds = [];

  const observer =
    !motionReduced && 'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
        )
      : null;

  const registerNodes = (root = document) => {
    const nodes = Array.from(root.querySelectorAll('[data-reveal]:not(.is-revealed)'));
    if (nodes.length === 0) return;

    if (!observer) {
      nodes.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const vh = window.innerHeight || 800;
    nodes.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96) {
        el.classList.add('is-revealed');
      } else {
        observer.observe(el);
      }
    });

    const timer = window.setTimeout(() => {
      nodes.forEach((el) => el.classList.add('is-revealed'));
    }, 1500);
    fallbackTimerIds.push(timer);
  };

  registerNodes(document);

  const wrapper = document.querySelector('.main-content-wrapper');
  const mo =
    wrapper && 'MutationObserver' in window
      ? new MutationObserver(() => {
          registerNodes(wrapper);
        })
      : null;
  if (mo && wrapper) {
    mo.observe(wrapper, { childList: true, subtree: true });
  }

  return () => {
    fallbackTimerIds.forEach((id) => window.clearTimeout(id));
    if (observer) observer.disconnect();
    if (mo) mo.disconnect();
  };
}
