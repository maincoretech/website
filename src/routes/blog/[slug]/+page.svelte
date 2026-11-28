<script>
  import Article from '$lib/blog/Article.svelte';
  import Icon from '$lib/site/Icon.svelte';
  import { ripple } from '$lib/site/ripple.js';

  let { data } = $props();
</script>
<div class="article" lang="zh-Hans">
  <a href="/blog" class="icon-button action press" lang="en" aria-label="back to blog"
    title="back to blog" use:ripple><Icon name="back" /></a>
  <Article meta={data.meta} articleKey={data.slug}>
    <data.Content />
  </Article>
</div>
