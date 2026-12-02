# maincore website

[maincore.work](https://maincore.work) · [English](README.md)

```sh
bun install
bun run dev
```

`bun run check` 检查网站并构建到 `build/`。

- [文章](src/lib/content/blog/) · [参考文档](src/lib/content/reference/) · [作品](src/lib/content/works.js) · [时间线](src/lib/content/timeline.js)

在文章目录新增 Markdown 文件即可添加博文。`priority` 最高的一篇显示在 Blog 首位，同优先级按日期排序。每个参考项目以 `index.md` 为概览，主题页通过文件头的 `group` 和 `order` 设置侧栏分组和顺序。构建时会生成本页章节、阅读时间和搜索数据。

[许可](LICENSE)
