<script>
  import Icon from '$lib/site/Icon.svelte';
  import { ripple } from '$lib/site/ripple.js';

  let { posts, compactDate = false } = $props();
</script>

<ul class="posts" role="list">
  {#each posts as post (post.slug)}
    <li>
      <a
        href={post.href}
        class="post press"
        use:ripple
        data-sveltekit-preload-code="viewport"
        data-sveltekit-preload-data="tap"
      >
        <span class="post-meta">
          {#if post.date}
            <time datetime={post.date}>{(compactDate ? post.date.slice(5) : post.date).replaceAll('-', '.')}</time>
          {/if}
          {#if post.author}<span>{post.author}</span>{/if}
        </span>
        <span class="post-summary">
          <strong>{post.title}</strong>
          {#if post.description}<span>{post.description}</span>{/if}
        </span>
        <span class="post-arrow"><Icon name="arrow" size={16} /></span>
      </a>
    </li>
  {/each}
</ul>
