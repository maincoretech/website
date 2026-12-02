import { reducedMotionQuery } from './motion.js';

export function ripple(root) {
  const reduced = matchMedia(reducedMotionQuery);
  const active = new Map();

  function cancel(node) {
    for (const animation of active.get(node) ?? []) animation.cancel();
  }

  function press(event) {
    if (reduced.matches || !event.isPrimary || event.button !== 0) return;
    const node = event.target.closest?.('.press');
    if (!node || !root.contains(node)) return;
    const ripples = active.get(node) ?? new Set();
    if (ripples.size >= 2) return;
    const intensity = Number(node.dataset.ripple ?? 0.14);

    const { left, top, width, height } = node.getBoundingClientRect();
    const x = event.clientX - left;
    const y = event.clientY - top;
    const radius = Math.min(128, Math.hypot(Math.max(x, width - x), Math.max(y, height - y)));

    const layer = document.createElement('span');
    layer.className = 'ripple';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = `left:${x - radius}px;top:${y - radius}px;width:${radius * 2}px;height:${radius * 2}px`;
    node.append(layer);
    const animation = layer.animate(
      [
        { transform: 'scale(.12)', opacity: 0, easing: 'ease-out' },
        { transform: 'scale(.36)', opacity: intensity, offset: 0.16, easing: 'cubic-bezier(.22, .55, .35, 1)' },
        { transform: 'scale(.98)', opacity: intensity * 0.52, offset: 0.7, easing: 'ease-in-out' },
        { transform: 'scale(1)', opacity: 0 }
      ],
      430
    );
    active.set(node, ripples);
    ripples.add(animation);
    const remove = () => {
      layer.remove();
      ripples.delete(animation);
      if (!ripples.size) active.delete(node);
    };
    animation.finished.then(remove, remove);
  }

  function cancelPress(event) {
    cancel(event.target.closest?.('.press'));
  }

  root.addEventListener('pointerdown', press);
  root.addEventListener('pointercancel', cancelPress);
  return {
    destroy() {
      for (const node of active.keys()) cancel(node);
      root.removeEventListener('pointerdown', press);
      root.removeEventListener('pointercancel', cancelPress);
    }
  };
}
