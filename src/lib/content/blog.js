import { articleDate, groupPages } from './collection.js';

const metadata = import.meta.glob('/src/lib/content/blog/*.md', {
  eager: true,
  query: '?content-metadata',
  import: 'default'
});
export const posts = Object.entries(metadata)
  .map(([path, meta]) => {
    const slug = path.split('/').at(-1).slice(0, -3);
    return {
      slug,
      path,
      href: '/blog/' + slug,
      title: meta.title ?? slug,
      author: meta.author ?? '',
      description: meta.description ?? '',
      date: articleDate(meta.date),
      priority: meta.priority ?? 0
    };
  })
  .sort((a, b) => b.priority - a.priority || b.date.localeCompare(a.date));

export const featuredPost = posts[0];

export const postGroups = groupPages(
  posts.filter((post) => post !== featuredPost),
  (post) => post.date.slice(0, 4)
).sort(([a], [b]) => b.localeCompare(a));
export const readingOrder = [featuredPost, ...postGroups.flatMap(([, group]) => group)].filter(Boolean);
