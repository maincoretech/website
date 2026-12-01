import { motionAllowed } from '$lib/site/motion.js';

const focusDuration = 520;
const handoffDuration = 100;
const handoffFill = '24%';
const pulseDuration = 1040;

function findRange(block, pattern) {
  const match = pattern.exec(block.textContent);
  if (!match) return;

  const range = document.createRange();
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  const end = match.index + match[0].length;
  let offset = 0;
  let started = false;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const next = offset + node.length;
    if (!started && match.index < next) {
      range.setStart(node, match.index - offset);
      started = true;
    }
    if (started && end <= next) {
      range.setEnd(node, end - offset);
      return range;
    }
    offset = next;
  }
}

function convergeOn(target, rect, delay) {
  const main = target.closest('main');
  if (!main || !rect.width || !rect.height) return;

  const bounds = main.getBoundingClientRect();
  const frame = (inline, block) => {
    const left = Math.max(bounds.left, rect.left - inline);
    const right = Math.min(bounds.right, rect.right + inline);
    const top = Math.max(bounds.top, 0, rect.top - block);
    const bottom = Math.min(bounds.bottom, window.innerHeight, rect.bottom + block);
    return {
      left: left - bounds.left + 'px',
      top: top - bounds.top + 'px',
      width: Math.max(0, right - left) + 'px',
      height: Math.max(0, bottom - top) + 'px'
    };
  };
  const wide = {
    ...frame(Math.min(280, window.innerWidth * 0.34), Math.min(140, window.innerHeight * 0.2)),
    borderRadius: '14px',
    '--search-flash': '12%'
  };
  const tight = { ...frame(0, 0), borderRadius: '0px', '--search-flash': handoffFill };
  const box = document.createElement('div');
  box.className = 'search-focus';
  box.setAttribute('aria-hidden', 'true');
  main.append(box);

  const duration = focusDuration + handoffDuration;
  const animation = box.animate(
    [
      { ...wide, opacity: 0 },
      { ...wide, opacity: 1, offset: 0.14, easing: 'cubic-bezier(.2, .8, .2, 1)' },
      { ...tight, opacity: 1, offset: focusDuration / duration },
      { ...tight, opacity: 0 }
    ],
    { duration, delay }
  );
  const remove = () => box.remove();
  animation.finished.then(remove, remove);
  return animation;
}

export function flashMatch(url, pattern, fromKeyboard) {
  const entry = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
  const article = !entry && document.querySelector('#site-content article');
  const blocks = entry
    ? entry.matches('h2, h3')
      ? [entry]
      : entry.querySelectorAll('h2, p, time, .work-category')
    : article?.querySelectorAll('h1, .prose :is(h2, h3, h4, p, li, pre, th, td, summary)');
  if (!blocks) return;

  let range;
  let target = entry?.querySelector('h2, p') || entry || article.querySelector('h1') || article;
  for (const block of blocks) {
    range = findRange(block, pattern);
    if (range) {
      target = block;
      break;
    }
  }

  for (let details = target.closest('details'); details; details = details.parentElement?.closest('details')) {
    details.open = true;
  }
  if (fromKeyboard) {
    const focusTarget = target.closest('a[href]') ?? target;
    if (focusTarget.tabIndex < 0 && !focusTarget.hasAttribute('tabindex')) {
      focusTarget.tabIndex = -1;
      focusTarget.addEventListener('blur', () => focusTarget.removeAttribute('tabindex'), { once: true });
    }
    focusTarget.focus({ preventScroll: true });
  }
  const destination = range ?? target;
  let rect = destination.getBoundingClientRect();
  if (rect.top < 28 || rect.bottom > window.innerHeight - 28) {
    window.scrollBy({ top: rect.top - window.innerHeight * 0.28, behavior: 'instant' });
    rect = destination.getBoundingClientRect();
  }

  const highlight = range && CSS.highlights && typeof Highlight === 'function' ? new Highlight(range) : null;
  if (highlight) CSS.highlights.set('search-match', highlight);
  else target.classList.add('search-match');

  const animate = motionAllowed();
  const delay = animate && !entry ? 150 : 0;
  const convergence = animate ? convergeOn(target, rect, delay) : undefined;
  const pulseDelay = delay + (convergence ? focusDuration : 0);
  const pulse = animate
    ? [
        { '--search-flash': '0%', offset: 0 },
        { '--search-flash': handoffFill, offset: handoffDuration / pulseDuration, easing: 'ease-out' },
        { '--search-flash': '45%', offset: 0.24, easing: 'ease-in-out' },
        { '--search-flash': '0%', offset: 0.5, easing: 'ease-in-out' },
        { '--search-flash': '45%', offset: 0.75, easing: 'ease-in-out' },
        { '--search-flash': '0%', offset: 1 }
      ]
    : [{ '--search-flash': '35%' }, { '--search-flash': '35%' }];
  const animation = target.animate(pulse, { duration: animate ? pulseDuration : 1250, delay: pulseDelay });

  let cleared = false;
  const clear = () => {
    if (cleared) return;
    cleared = true;
    if (highlight && CSS.highlights.get('search-match') === highlight) CSS.highlights.delete('search-match');
    if (!highlight) target.classList.remove('search-match');
  };
  animation.finished.then(clear, clear);
  return () => {
    convergence?.cancel();
    animation.cancel();
    clear();
  };
}
