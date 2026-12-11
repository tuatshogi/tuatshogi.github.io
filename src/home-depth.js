// Depth for the home sections below the hero: each element that home-sections.css gives a --depth moves at its own speed as the
// page scrolls (positive lags behind like something further away, negative runs ahead like something nearer), and elements with
// a --bg-depth get the same shift as --depth-shift for a pseudo-element backdrop. Uses the `translate` property, so it adds to the
// reveal transforms instead of replacing them. Loaded only without reduced motion.
const MAX_SHIFT = 60;
// Sections with a --lag are a pile of cards: once a section's centre has passed the middle of the screen it slows to (1 - lag) of
// the scroll and sinks back a little, while the next section (stacked above it in home-sections.css) is drawn up over it. Lags
// differ by section; no section may sit higher than the one below it, so no gap ever opens between them. The furthest a section
// falls behind, as a share of the screen height, and how far it shrinks by then.
const MAX_LAG = 0.75;
const SINK = 0.05;
// A card eases into its lag and out again along a smootherstep, so its speed never jumps; its steepest point slows it by its lag.
const EASE_SPAN = 1.875;
const smootherstep = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (t * (t * 6 - 15) + 10));
// A smooth maximum (never below the larger value, so still no gap), so a card pushed by the one below does not lurch. The blend
// narrows to nothing as the push does, so cards at rest stay exactly in place.
const SOFT = 24;
const softMax = (a, b) => {
  const k = Math.min(SOFT, Math.max(0, b));
  const d = b - a;
  if (d <= -k) return a;
  if (d >= k) return b;
  return a + ((d + k) * (d + k)) / (4 * k);
};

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
      if (lag) {
        element.style.transformOrigin = "50% 0";
        element.style.willChange = "translate, scale";
        layers.push({
          element,
          depth: lag,
          lag: true,
          apply: (shift, sink = 0) => {
            move(shift);
            element.style.scale = sink ? String(Math.round((1 - sink) * 1e4) / 1e4) : "";
          },
        });
      }
      if (backdrop) layers.push({ element, depth: backdrop, apply: (shift) => element.style.setProperty("--depth-shift", `${shift}px`) });
    });
  });
  if (!layers.length) return;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const phone = window.matchMedia("(max-width: 767px)");
  let centres = [];
  let heights = [];
  let frame = 0;
  // The screen height. On touch screens it is taken again only when the width changes, so a phone's address bar coming and going
  // does not make the cards jump; elsewhere (a window resized, DevTools docked) it follows the window.
  const touch = window.matchMedia("(pointer: coarse)");
  let viewHeight = window.innerHeight;
  let viewWidth = window.innerWidth;

  // Page positions of the element centres, measured without the shifts.
  const measure = () => {
    layers.forEach((layer) => layer.apply(0));
    const rects = layers.map(({ element }) => element.getBoundingClientRect());
    centres = rects.map((rect) => rect.top + window.scrollY + rect.height / 2);
    heights = rects.map((rect) => rect.height);
  };
  const update = () => {
    frame = 0;
    const middle = window.scrollY + viewHeight / 2;
    const scale = motion.matches ? 0 : phone.matches ? 0.5 : 1;
    const maxLag = MAX_LAG * viewHeight * (scale ? 1 : 0);
    const shifts = layers.map((layer, index) => {
      const away = centres[index] - middle;
      if (layer.lag) return maxLag ? maxLag * smootherstep((-away * layer.depth) / (maxLag * EASE_SPAN)) : 0;
      // The plain layers ease into their limit too, instead of stopping dead.
      const limit = MAX_SHIFT * (scale ? 1 : 0);
      return limit ? limit * Math.tanh((away * layer.depth * scale) / limit) : 0;
    });
    // Cards in page order, from the bottom up: each card's bottom edge, after it has shrunk from its top by its sink, stays at or
    // below the top of the card after it.
    const cards = layers.map((layer, index) => index).filter((index) => layers[index].lag);
    for (let i = cards.length - 2; i >= 0; i -= 1) {
      const shrink = maxLag ? (heights[cards[i]] * SINK) / maxLag : 0;
      shifts[cards[i]] = softMax(shifts[cards[i]], shifts[cards[i + 1]] / Math.max(0.1, 1 - shrink));
    }
    layers.forEach((layer, index) => {
      const shift = Math.round(shifts[index] * 10) / 10;
      if (layer.lag) layer.apply(shift, maxLag ? SINK * Math.min(1, shift / maxLag) : 0);
      else layer.apply(shift);
    });
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  const remeasure = () => {
    if (window.innerWidth !== viewWidth || !touch.matches) {
      viewWidth = window.innerWidth;
      viewHeight = window.innerHeight;
    }
    measure();
    update();
  };

  remeasure();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("load", remeasure);
  window.addEventListener("resize", remeasure, { passive: true });
  new ResizeObserver(remeasure).observe(document.body);
  motion.addEventListener("change", schedule);
  phone.addEventListener("change", remeasure);
}
