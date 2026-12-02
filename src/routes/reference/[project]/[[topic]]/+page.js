import { error } from '@sveltejs/kit';
import { projects, references } from '$lib/content/references.js';
import { adjacentPages } from '$lib/content/collection.js';

const modules = import.meta.glob('/src/lib/content/reference/*/*.md');
export const entries = () => references.map(({ project, topic }) => (topic ? { project, topic } : { project }));

export async function load({ params }) {
  const project = projects.find((entry) => entry.project === params.project);
  if (!project) error(404, '文档未找到。');

  const pages = [project, ...project.groups.flatMap(([, topics]) => topics)];
  const page = pages.find((entry) => entry.topic === params.topic);
  if (!page) error(404, '文档未找到。');

  const { default: Content, metadata } = await modules[page.path]();
  const title = page.topic ? project.title + ' · ' + page.title : page.title;
  return {
    Content,
    meta: { ...metadata, title, heading: page.title },
    href: page.href,
    adjacent: adjacentPages(pages, page.href)
  };
}
