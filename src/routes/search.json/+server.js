import { json } from '@sveltejs/kit';
import { timeline } from '$lib/content/timeline.js';
import { works } from '$lib/content/works.js';
import { posts } from '$lib/content/blog.js';
import { references } from '$lib/content/references.js';

export const prerender = true;

const sources = import.meta.glob('/src/lib/content/{blog/*,reference/*/*}.md', {
  query: '?search-text',
  import: 'default',
  eager: true
});

function searchablePage({ path, href, title, description }) {
  return { href, title, text: [description, sources[path]].filter(Boolean).join(' ') };
}

export function GET() {
  const articles = posts.map(searchablePage);
  const docs = references.flatMap((page) => [
    { ...searchablePage(page), aliases: page.project + ' ' + (page.topic ?? 'reference') },
    ...page.commands.map(({ id, names, description }) => ({
      href: page.href + '#' + id,
      title: names.join(' / '),
      names,
      text: description.replaceAll('`', '')
    }))
  ]);
  const events = timeline.flatMap(({ events }) =>
    events.map(({ id, date, part, end, text }) => {
      const period = [date, end].filter(Boolean).join('–');
      const title = ['timeline', [period, part].filter(Boolean).join(' ')].filter(Boolean).join(' · ');
      return { href: '/about#' + encodeURIComponent(id), title, text };
    })
  );
  const projects = works.map(({ id, name, category }) => ({
    href: '/works#' + id,
    title: name,
    aliases: name.toLowerCase() === id ? '' : id,
    text: category
  }));
  return json([...articles, ...docs, ...events, ...projects]);
}
