/**
 * Pauses the looping CSS animations of anything that is off screen.
 *
 * Every section and project panel carries ambient loops (shines, pulses,
 * mock UIs). Left running they keep the browser restyling and repainting
 * parts of the page nobody can see. Marking them with data-off pauses those
 * loops; they pick up again where they stopped as soon as they come back.
 */
export function pauseOffscreen(): () => void {
  if (typeof IntersectionObserver === 'undefined') return () => {};
  const targets = document.querySelectorAll<HTMLElement>('main > section, .panel, .footer');
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) e.target.removeAttribute('data-off');
        else e.target.setAttribute('data-off', '');
      }
    },
    { rootMargin: '200px 200px' },
  );
  targets.forEach((t) => io.observe(t));
  return () => io.disconnect();
}
