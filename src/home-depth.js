// Depth for the home sections below the hero: each element that home-sections.css gives a --depth moves at its own speed as the
// page scrolls (positive lags behind like something further away, negative runs ahead like something nearer), and elements with
// a --bg-depth get the same shift as --depth-shift for a pseudo-element backdrop. Uses the `translate` property, so it adds to the
// reveal transforms instead of replacing them. Loaded only without reduced motion.
const MAX_SHIFT = 60;
// Sections with a --lag fall behind the scroll once their centre has passed the middle of the screen, up to this far, so the
// section after each one (stacked above it in home-sections.css) slides up over it. Lags shrink down the page, so no gap opens.
const MAX_LAG = 260;

export function mountDepth(roots) {
  const layers = [];
  roots.forEach((root) => {
    [root, ...root.querySelectorAll("*")].forEach((element) => {
      const style = getComputedStyle(element);
      const depth = parseFloat(style.getPropertyValue("--depth"));
      const backdrop = parseFloat(style.getPropertyValue("--bg-depth"));
      const lag = parseFloat(style.getPropertyValue("--lag"));
      const move = (shift) => { element.style.translate = `0 ${shift}px`; };
      if (depth) layers.push({ element, depth, apply: move });
      if (lag) layers.push({ element, depth: lag, lag: true, apply: move });
      if (backdrop) layers.push({ element, depth: backdrop, apply: (shift) => element.style.setProperty("--depth-shift", `${shift}px`) });
    });
  });
  if (!layers.length) return;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const phone = window.matchMedia("(max-width: 767px)");
  let centres = [];
  let frame = 0;

  // Page positions of the element centres, measured without the shifts.
  const measure = () => {
    layers.forEach((layer) => layer.apply(0));
    centres = layers.map(({ element }) => {
      const rect = element.getBoundingClientRect();
      return rect.top + window.scrollY + rect.height / 2;
    });
  };
  const update = () => {
    frame = 0;
    const middle = window.scrollY + window.innerHeight / 2;
    const scale = motion.matches ? 0 : phone.matches ? 0.5 : 1;
    layers.forEach((layer, index) => {
      const away = centres[index] - middle;
      const shift = layer.lag
        ? Math.min(MAX_LAG * scale, Math.max(0, -away) * layer.depth * scale)
        : Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, away * layer.depth * scale));
      layer.apply(Math.round(shift * 10) / 10);
    });
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  const remeasure = () => {
    measure();
    update();
  };

  remeasure();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("load", remeasure);
  new ResizeObserver(remeasure).observe(document.body);
  motion.addEventListener("change", schedule);
  phone.addEventListener("change", remeasure);
}
