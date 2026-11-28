export const navigationLinks = [
  { href: '/works', label: 'works', icon: 'grid' },
  { href: '/blog', label: 'blog', icon: 'book' },
  { href: '/about', label: 'about', icon: 'info' }
];

export const outlineContext = Symbol('outlineContext');

export function sectionForPath(path) {
  return navigationLinks.find(({ href }) => path === href)?.href
    ?? (path.startsWith('/blog/') ? '/blog' : null);
}
