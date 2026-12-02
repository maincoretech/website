export function articleDate(value) {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : '';
}

export function groupPages(pages, keyOf) {
  const groups = new Map();
  for (const page of pages) {
    const key = keyOf(page);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(page);
  }
  return [...groups];
}

export function adjacentPages(pages, href) {
  const current = pages.findIndex((page) => page.href === href);
  if (current < 0) return [];
  return [pages[current - 1], pages[current + 1]].map((page) => page && { href: page.href, title: page.title });
}
