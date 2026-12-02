import { groupPages } from './collection.js';

const metadata = import.meta.glob('/src/lib/content/reference/*/*.md', {
  eager: true,
  query: '?content-metadata',
  import: 'default'
});

export const references = Object.entries(metadata)
  .map(([path, meta]) => {
    const [, project, filename] = path.split('/').slice(-3);
    const name = filename.slice(0, -3);
    const topic = name === 'index' ? undefined : name;
    return { ...meta, path, project, topic, href: '/reference/' + project + (topic ? '/' + topic : '') };
  })
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

export const projects = references
  .filter(({ topic }) => !topic)
  .map((overview) => {
    const topics = references.filter((entry) => entry.project === overview.project && entry.topic);
    const groups = groupPages(topics, (entry) => entry.group ?? '参考');
    return { ...overview, groups };
  });
