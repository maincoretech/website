export const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

export function motionAllowed() {
  return typeof window !== 'undefined' && !matchMedia(reducedMotionQuery).matches;
}

export function createRouteMotion(getContent) {
  let active;

  return ({ from, to }) => {
    if (!from || !to || from.url.pathname === to.url.pathname) return;
    active?.cancel();
    active = undefined;

    const content = getContent();
    if (!content?.animate || to.url.hash || !motionAllowed()) return;

    const shade = document.createElement('div');
    shade.className = 'route-shade';
    shade.setAttribute('aria-hidden', 'true');
    content.append(shade);
    const animation = shade.animate([{ opacity: 0.65 }, { opacity: 0 }], {
      duration: 340,
      easing: 'cubic-bezier(.25, .1, .25, 1)',
      fill: 'both'
    });
    active = animation;
    const clear = () => {
      shade.remove();
      if (active === animation) active = undefined;
    };
    animation.finished.then(clear, clear);
  };
}
