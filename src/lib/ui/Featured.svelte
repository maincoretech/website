<script>
  import Icon from './Icon.svelte';
  import './cards.css';

  let { entry, byline = false, preload } = $props();
</script>

<a href={entry.href} class="card featured press" class:byline data-sveltekit-preload-code={preload}>
  {#if byline}
    <span class="featured-meta">
      {#if entry.date}<time datetime={entry.date}>{entry.date.replaceAll('-', '.')}</time>{/if}
      {#if entry.author}<span>{entry.author}</span>{/if}
    </span>
  {/if}
  <strong class="card-title">{entry.title}</strong>
  {#if entry.description}<span class="excerpt" lang="zh-Hans">{entry.description}</span>{/if}
  <span class="card-arrow"><Icon name="arrow" /></span>
</a>
