<script>
  import { preloadData } from '$app/navigation';
  import { navigating } from '$app/state';
  import { onMount } from 'svelte';
  import Meta from '$lib/site/Meta.svelte';
  import List from './List.svelte';
  import Featured from '$lib/ui/Featured.svelte';
  import { labels } from '$lib/site/labels.js';
  import { featuredPost, postGroups } from '$lib/content/blog.js';
  import './blog.css';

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
    <Featured entry={featuredPost} byline preload="viewport" />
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
