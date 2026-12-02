import { error } from '@sveltejs/kit';
import { posts, readingOrder } from '$lib/content/blog.js';
import { adjacentPages } from '$lib/content/collection.js';

const modules = import.meta.glob('/src/lib/content/blog/*.md');
export const entries = () => posts.map(({ slug }) => ({ slug }));

export async function load({ params }) {
  const post = posts.find(({ slug }) => slug === params.slug);
  if (!post) error(404, '文章未找到。');
  const { default: Content, metadata: meta } = await modules[post.path]();
  return { Content, meta, href: post.href, adjacent: adjacentPages(readingOrder, post.href) };
}
