/**
 * Fallbacks de movimiento para navegadores sin scroll-driven animations (Firefox, Safari < 26):
 * - [data-reveal]: añade .is-in al entrar en pantalla.
 * - [data-scroll-progress]: expone --progress (0–1) según el scroll dentro del elemento.
 */
const supportsTimeline = CSS.supports('animation-timeline: view()');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!supportsTimeline && !reduced) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

  const tracked = [...document.querySelectorAll<HTMLElement>('[data-scroll-progress]')];
  if (tracked.length) {
    let ticking = false;
    const update = () => {
      for (const el of tracked) {
        const range = Number(el.dataset.scrollProgress || 0.7) * innerHeight;
        const p = Math.min(1, Math.max(0, scrollY / range));
        el.style.setProperty('--progress', p.toFixed(3));
      }
      ticking = false;
    };
    addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }
}
