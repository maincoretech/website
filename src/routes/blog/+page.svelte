<script>
  import { preloadData } from '$app/navigation';
  import { navigating } from '$app/state';
  import { onMount } from 'svelte';
  import Meta from '$lib/site/Meta.svelte';
  import List from '$lib/blog/List.svelte';
  import Icon from '$lib/site/Icon.svelte';
  import { labels } from '$lib/site/labels.js';
  import { featuredPost, postGroups } from '$lib/blog/posts.js';
  import { ripple } from '$lib/site/ripple.js';

  onMount(() => {
    if (!featuredPost || !window.requestIdleCallback || navigator.connection?.saveData) return;
    const idle = window.requestIdleCallback(() => {
      if (document.visibilityState === 'visible' && !navigating.to) {
        preloadData(featuredPost.href).catch(() => {});
      }
    });
    return () => window.cancelIdleCallback(idle);
  });
</script>

<Meta title="blog · maincore" description="Development notes, software architecture, and benchmarks from maincore." />
<div class="page">
  <h1 class="visually-hidden" lang="en">blog</h1>

  {#if featuredPost}
    <a
      href={featuredPost.href}
      class="featured press"
      use:ripple
      data-sveltekit-preload-code="viewport"
      data-sveltekit-preload-data="hover"
    >
      <span class="featured-meta">
        {#if featuredPost.date}<time datetime={featuredPost.date}>{featuredPost.date.replaceAll('-', '.')}</time>{/if}
        {#if featuredPost.author}<span>{featuredPost.author}</span>{/if}
      </span>
      <strong>{featuredPost.title}</strong>
      {#if featuredPost.description}<span class="excerpt">{featuredPost.description}</span>{/if}
      <span class="featured-arrow"><Icon name="arrow" /></span>
    </a>
  {:else}
    <p>{$labels.emptyBlog}</p>
  {/if}

  {#each postGroups as [year, posts] (year)}
    <section class="post-group">
      <h2>{year || $labels.other}</h2>
      <List {posts} compactDate={Boolean(year)} />
    </section>
  {/each}
</div>
