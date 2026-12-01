import { error } from '@sveltejs/kit';
import { references } from '$lib/reference/catalog.js';
import { adjacentPages } from '$lib/site/navigation.js';

const modules = import.meta.glob('/src/lib/reference/content/*/*.md');

export const entries = () => references.map(({ project, topic }) => (topic ? { project, topic } : { project }));

export async function load({ params }) {
  const reference = references.find(({ project, topic }) => project === params.project && topic === params.topic);
  if (!reference) return error(404, '文档未找到。');
  const { default: Content, metadata: meta } = await modules[reference.path]();
  const projectPages = references.filter(({ project }) => project === reference.project);
  const overview = projectPages.find(({ topic }) => !topic);
  const title = reference.topic ? overview.title + ' · ' + reference.title : reference.title;
  return {
    Content,
    meta: { ...meta, title, heading: reference.title },
    href: reference.href,
    adjacent: adjacentPages(projectPages, reference.href)
  };
}
