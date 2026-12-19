let cancelActive: (() => void) | null = null;

// Native smooth scroll aims at the target's position when the click happens. Lazy-loaded
// images then shift the page, so it stops short. Re-measure every frame until the layout settles.
export function scrollToId(id: string) {
  const target = document.getElementById(id);
  if (!target) return;

  cancelActive?.();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const interrupts = ["wheel", "touchstart", "keydown", "mousedown"] as const;
  const startedAt = performance.now();
  let frame = 0;
  let settledFrames = 0;

  const stop = () => {
    cancelAnimationFrame(frame);
    interrupts.forEach((type) => window.removeEventListener(type, stop));
    cancelActive = null;
  };

  const step = (now: number) => {
    const distance = target.getBoundingClientRect().top;
    if (Math.abs(distance) < 1) {
      settledFrames += 1;
      if (settledFrames > 30) return stop();
    } else {
      settledFrames = 0;
      const stepSize = reduceMotion ? distance : Math.sign(distance) * Math.min(Math.abs(distance), Math.max(2, Math.abs(distance) * 0.12));
      window.scrollBy({ top: stepSize, behavior: "instant" });
    }
    if (now - startedAt > 6000) return stop();
    frame = requestAnimationFrame(step);
  };

  interrupts.forEach((type) => window.addEventListener(type, stop, { passive: true }));
  cancelActive = stop;
  frame = requestAnimationFrame(step);
}
