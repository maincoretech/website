<script>
  import { getContext, tick, untrack } from 'svelte';
  import { MediaQuery } from 'svelte/reactivity';
  import { labels } from '$lib/site/labels.js';
  import Icon from '$lib/site/Icon.svelte';
  import Progress from './Progress.svelte';
  import { outlineContext } from '$lib/site/navigation.js';
  import { ripple } from '$lib/site/ripple.js';

  let { body, routeKey } = $props();

  const registerOutline = getContext(outlineContext);
  const wide = new MediaQuery('(min-width: 1080px) and (min-height: 450px)');
  const sidebar = $derived(wide.current);
  let headings = $state([]);
  const hasHeadings = $derived(headings.length > 0);
  let currentId = $state('');
  let track = $state();
  const currentIndex = $derived(headings.findIndex(({ id }) => id === currentId));
  let details = $state();
  let summary = $state();

  function close() {
    if (details) details.open = false;
  }

  $effect(() => {
    if (sidebar && hasHeadings) return registerOutline(outline);
  });

  $effect(() => {
    routeKey;
    const target = body;
    if (!target) return;

    let cancelled = false;
    let stopTracking;
    let frame = 0;
    untrack(close);
    tick().then(() => {
      if (cancelled) return;
      const nodes = [...target.querySelectorAll('h2, h3')];
      headings = nodes.map((node, index) => {
        node.id ||= 'article-section-' + index;
        return { id: node.id, text: node.textContent.trim(), nested: node.tagName === 'H3' };
      });
      if (!nodes.length) return;

      function update() {
        frame = 0;
        const boundary = Math.min(window.innerHeight * 0.25, 150);
        let active = nodes[0];
        for (const node of nodes) {
          if (node.getBoundingClientRect().top > boundary) break;
          active = node;
        }
        currentId = active.id;
      }

      function schedule() {
        if (!frame) frame = requestAnimationFrame(update);
      }

      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      stopTracking = () => {
        window.removeEventListener('scroll', schedule);
        window.removeEventListener('resize', schedule);
        cancelAnimationFrame(frame);
      };

      // Existing blog section links use IDs assigned when the article mounts.
      if (location.hash.startsWith('#article-section-')) {
        tick().then(() => {
          if (!cancelled) nodes.find((node) => '#' + node.id === location.hash)?.scrollIntoView();
        });
      }
      update();
    });

    return () => {
      cancelled = true;
      stopTracking?.();
    };
  });
</script>

<svelte:window
  onclick={(event) => {
    if (details?.open && !details.contains(event.target)) close();
  }}
  onkeydown={(event) => {
    if (event.key === 'Escape' && !event.defaultPrevented && details?.open && details.contains(event.target)) {
      close();
      summary?.focus();
    }
  }}
/>

{#snippet links()}
  <nav class="links" aria-label={$labels.contents}>
    <div class="track" bind:this={track}>
      {#each headings as heading, index (heading.id)}
        <a
          class="press"
          class:nested={heading.nested}
          class:passed={index < currentIndex}
          href={'#' + heading.id}
          aria-current={index === currentIndex ? 'location' : undefined}
          onclick={close}
          use:ripple>{heading.text}</a
        >
      {/each}
      {#key routeKey}<Progress {track} activeIndex={currentIndex} nested={headings[currentIndex]?.nested} />{/key}
    </div>
  </nav>
{/snippet}

{#if headings.length}
  {#if !sidebar}
    <details class="contents expressive-overlay" bind:this={details}>
      <summary class="press press-scale" bind:this={summary} use:ripple>
        <Icon name="list" size={18} />
        <span>{$labels.contents}</span>
        <span class="toggle expressive-chevron"><Icon name="chevron-down" size={16} /></span>
      </summary>
      {@render links()}
    </details>
  {/if}
{/if}

{#snippet outline()}
  <aside class="outline">
    <div class="title"><Icon name="list" size={18} />{$labels.contents}</div>
    {@render links()}
  </aside>
{/snippet}

<style>
  .contents,
  .outline {
    --toc-surface: var(--surface);
  }
  .contents {
    position: sticky;
    top: 8px;
    z-index: 2;
    width: fit-content;
    margin-block-start: calc(-1 * var(--control-height));
    margin-inline-start: auto;
  }
  summary {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--control-height);
    padding-inline: 13px 11px;
    border-radius: var(--shape-full);
    color: var(--on-surface);
    background: var(--toc-surface);
    font-size: 0.9rem;
    cursor: pointer;
    list-style: none;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary:focus-visible,
  a:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -2px;
  }
  .toggle {
    display: flex;
    margin-inline-start: 4px;
  }
  .contents:not([open]) .links {
    pointer-events: none;
  }

  .links {
    overflow: auto;
    overscroll-behavior: contain;
  }
  .track {
    --toc-nested-indent: 12px;
    position: relative;
    display: grid;
    gap: 3px;
  }
  .contents .links {
    --toc-surface: var(--surface-high);
    position: absolute;
    inset: calc(100% + 7px) 0 auto auto;
    width: min(340px, calc(100vw - 56px));
    max-height: min(53svh, 360px);
    padding: var(--popover-padding);
    border-radius: var(--shape-popover);
    background: var(--toc-surface);
    box-shadow: 0 8px 26px rgb(0 0 0 / 25%);
  }

  .outline {
    min-width: 0;
  }
  .title {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 36px;
    padding-inline: 12px;
    color: var(--on-surface);
    font-size: 0.9rem;
    font-weight: 600;
  }
  .outline .links {
    max-height: calc(100svh - 172px);
    padding: 5px 2px 5px 0;
  }

  a {
    display: flex;
    align-items: center;
    min-height: 40px;
    padding: 8px 12px;
    border-radius: var(--shape-md);
    color: var(--muted);
    font-size: 0.86rem;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }
  a.nested {
    padding-inline-start: 24px;
  }
  .contents .links a {
    border-radius: calc(var(--shape-popover) - var(--popover-padding));
  }
  .outline a {
    border-radius: var(--shape-full);
  }
  a[aria-current='location'] {
    color: var(--on-tonal);
    background: var(--tonal);
  }
  .track a {
    --toc-entry-indent: 0px;
    position: relative;
    padding-inline-start: calc(34px + var(--toc-entry-indent));
  }
  .track a.nested {
    --toc-entry-indent: var(--toc-nested-indent);
  }
  .track a::after {
    position: absolute;
    inset-block-start: 50%;
    inset-inline-start: calc(15px + var(--toc-entry-indent));
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--accent);
    content: '';
    opacity: 0.58;
    transform: translateY(-50%);
    transition: opacity var(--expressive-effects-fast) var(--expressive-effects-ease);
  }
  .track :is(.passed, [aria-current='location'])::after {
    opacity: 0;
  }
  @media (pointer: coarse) {
    a {
      min-height: 48px;
    }
  }
</style>
