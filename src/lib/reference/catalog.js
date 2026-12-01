const metadata = import.meta.glob('/src/lib/reference/content/*/*.md', {
  eager: true,
  query: '?content-metadata',
  import: 'default'
});

export const references = Object.entries(metadata)
  .map(([path, meta]) => {
    const [, project, filename] = path.split('/').slice(-3);
    const name = filename.slice(0, -3);
    const topic = name === 'index' ? undefined : name;
    return { path, project, topic, href: '/reference/' + project + (topic ? '/' + topic : ''), ...meta };
  })
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

export const projects = references
  .filter(({ topic }) => !topic)
  .map((overview) => {
    const groups = new Map();
    for (const reference of references) {
      if (!reference.topic || reference.project !== overview.project) continue;
      const key = reference.group ?? '参考';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(reference);
    }
    return { ...overview, groups: [...groups] };
  });
