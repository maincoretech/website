import { adjacentPages } from '$lib/site/navigation.js';

const modules = import.meta.glob('./posts/*.md');
const metadata = import.meta.glob('./posts/*.md', { eager: true, query: '?content-metadata', import: 'default' });
function day(value) {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : '';
}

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
      date: day(meta.date),
      priority: meta.priority ?? 0
    };
  })
  .sort((a, b) => b.priority - a.priority || b.date.localeCompare(a.date));

export async function loadPost(slug) {
  const post = posts.find((item) => item.slug === slug);
  if (!post) return;
  const { default: Content, metadata: meta } = await modules[post.path]();
  return { Content, meta, slug, adjacent: adjacentPages(readingOrder, post.href) };
}

export const featuredPost = posts.find(({ slug }) => slug === 'keine-architecture') ?? posts[0];

const groups = new Map();
for (const post of posts) {
  if (post === featuredPost) continue;
  const year = post.date.slice(0, 4);
  if (!groups.has(year)) groups.set(year, []);
  groups.get(year).push(post);
}
export const postGroups = [...groups].sort(([a], [b]) => b.localeCompare(a));
const readingOrder = [...(featuredPost ? [featuredPost] : []), ...postGroups.flatMap(([, group]) => group)];
