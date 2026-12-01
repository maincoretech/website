<script>
  import Article from '$lib/blog/Article.svelte';

  let { data } = $props();
</script>

<div class="article" lang="zh-Hans">
  <Article meta={data.meta} articleKey={data.href} adjacent={data.adjacent} reference>
    <data.Content />
  </Article>
</div>
