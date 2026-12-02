# maincore website

[maincore.work](https://maincore.work) · [简体中文](README.zh-CN.md)

```sh
bun install
bun run dev
```

Run `bun run check` to check and build the site into `build/`.

- [Blog](src/lib/content/blog/) · [Reference](src/lib/content/reference/) · [Works](src/lib/content/works.js) · [Timeline](src/lib/content/timeline.js)

Add Blog posts as Markdown files in `blog/`. The highest `priority` gets the featured spot, with the newest post winning ties. In `reference/<project>/`, `index.md` is the project overview. Set `group` and `order` in each topic’s frontmatter to place it in the sidebar. The build generates the outline, reading time, and search data.

[License](LICENSE)
