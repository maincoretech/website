<script>
  import Article from '$lib/article/Article.svelte';

  let { data } = $props();
</script>

<Article meta={data.meta} articleKey={data.href} adjacent={data.adjacent} reference>
  <data.Content />
</Article>
