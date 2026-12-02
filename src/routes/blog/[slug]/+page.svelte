<script>
  import Article from '$lib/article/Article.svelte';
  import Giscus from './Giscus.svelte';

  let { data } = $props();
</script>

<Article meta={data.meta} articleKey={data.href} adjacent={data.adjacent}>
  <data.Content />
  {#snippet comments()}
    {#key data.href}<Giscus />{/key}
  {/snippet}
</Article>
