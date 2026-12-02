export const navigationLinks = [
  { href: '/works', label: 'works', icon: 'grid' },
  { href: '/blog', label: 'blog', icon: 'article' },
  { href: '/reference', label: 'ref', title: 'reference', icon: 'book' },
  { href: '/about', label: 'about', icon: 'info' }
];

export const outlineContext = Symbol('outlineContext');

export function sectionForPath(path) {
  return navigationLinks.find(({ href }) => path === href || path.startsWith(href + '/'))?.href ?? null;
}
