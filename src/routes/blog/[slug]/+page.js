import { error } from '@sveltejs/kit';
import { loadPost, posts } from '$lib/blog/posts.js';

export const entries = () => posts.map(({ slug }) => ({ slug }));

export async function load({ params }) {
  return (await loadPost(params.slug)) ?? error(404, '文章未找到。');
}
