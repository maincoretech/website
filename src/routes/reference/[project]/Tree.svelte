<script>
  import { page } from '$app/state';
  import { untrack } from 'svelte';
  import { projects } from '$lib/content/references.js';
  import Icon from '$lib/ui/Icon.svelte';

  let { open } = $props();
  let tree;
  let branches;
  let indicator;
  const current = $derived(page.url.pathname);
  const hash = $derived(page.url.hash);
  const initialPath = untrack(() => page.url.pathname);

  $effect(() => {
    // Reposition the tree on article and section changes, including hash-only links.
    current;
    hash;
    const active = tree?.querySelector('.tree-link[aria-current]');
    if (!active || !open) {
      indicator?.removeAttribute('data-visible');
      return;
    }

    revealCurrent(active);
    positionIndicator(active, indicator.hasAttribute('data-visible'));

    const observer = new ResizeObserver(() => positionIndicator(active));
    observer.observe(branches);
    observer.observe(active);
    return () => observer.disconnect();
  });

  function revealCurrent(active) {
    tree.setAttribute('data-locating', '');
    for (let group = active.closest('details'); group; group = group.parentElement.closest('details')) {
      group.open = true;
    }

    const viewport = tree.getBoundingClientRect();
    const row = active.getBoundingClientRect();
    if (row.top < viewport.top) tree.scrollTop += row.top - viewport.top;
    else if (row.bottom > viewport.bottom) tree.scrollTop += row.bottom - viewport.bottom;
    tree.removeAttribute('data-locating');
  }

  function positionIndicator(active, animate = false) {
    if (active.closest('details:not([open])')) {
      indicator.removeAttribute('data-visible');
      return;
    }

    const transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
    const width = `${active.offsetWidth}px`;
    const height = `${active.offsetHeight}px`;
    const { style } = indicator;
    if (style.transform !== transform || style.width !== width || style.height !== height) {
      indicator.toggleAttribute('data-snap', !animate);
      style.transform = transform;
      style.width = width;
      style.height = height;
    }
    indicator.setAttribute('data-visible', '');
    branches.setAttribute('data-positioned', '');
  }
</script>

{#snippet branch(title)}
  <summary class="tree-link press">
    <span>{title}</span>
    <span class="expressive-chevron"><Icon name="chevron-down" size={16} /></span>
  </summary>
{/snippet}

{#snippet link(href, label, selected, command = false)}
  <a {href} class="tree-link press" class:command aria-current={selected ? (command ? 'location' : 'page') : undefined}
    >{label}</a
  >
{/snippet}

<nav
  id="reference-tree"
  class="tree expressive-popover"
  data-open={open}
  aria-label="参考文档"
  lang="zh-Hans"
  bind:this={tree}
>
  <div class="branches" bind:this={branches}>
    <span class="indicator" aria-hidden="true" bind:this={indicator}></span>
    {#each projects as project (project.href)}
      <details
        class="project"
        open={projects.length === 1 || initialPath === project.href || initialPath.startsWith(project.href + '/')}
      >
        {@render branch(project.title)}
        <div class="nested">
          {@render link(project.href, '概览', current === project.href)}
          {#each project.groups as [group, topics] (group)}
            <details open={topics.some(({ href }) => initialPath === href)}>
              {@render branch(group)}
              <div class="nested">
                {#each topics as topic (topic.href)}
                  {#if topic.commands.length}
                    {@const currentCommand = topic.commands.some(({ id }) => hash === '#' + id)}
                    <details open={initialPath === topic.href}>
                      {@render branch(topic.title.replace('语句 · ', ''))}
                      <div class="nested">
                        {@render link(topic.href, '查看整组', current === topic.href && !currentCommand)}
                        {#each topic.commands as command (command.id)}
                          {@const anchor = '#' + command.id}
                          {@render link(
                            topic.href + anchor,
                            command.names.join(' / '),
                            current === topic.href && hash === anchor,
                            true
                          )}
                        {/each}
                      </div>
                    </details>
                  {:else}
                    {@render link(topic.href, topic.title, current === topic.href)}
                  {/if}
                {/each}
              </div>
            </details>
          {/each}
        </div>
      </details>
    {/each}
  </div>
</nav>

<style>
  .expressive-chevron {
    display: flex;
    flex: none;
    margin-inline-start: auto;
    color: var(--muted);
  }
  .tree {
    position: absolute;
    inset: calc(100% + 8px) 0 auto;
    max-block-size: min(65svh, 480px);
    overflow: auto;
    overscroll-behavior: contain;
    padding: 8px;
    border-radius: var(--shape-popover);
    background: var(--surface-high);
    box-shadow: 0 10px 30px #0005;
    font-size: 0.875rem;
  }
  .tree[data-open='true'] {
    pointer-events: auto;
  }
  .tree:global([data-locating]) details::details-content {
    transition: none;
  }
  .branches {
    position: relative;
    isolation: isolate;
    overflow: clip;
  }
  .indicator {
    --indicator-motion: var(--expressive-spatial-default) var(--expressive-spatial-ease);
    position: absolute;
    z-index: -1;
    top: 0;
    left: 0;
    border-radius: var(--shape-full);
    background: var(--tonal);
    opacity: 0;
    pointer-events: none;
    transition:
      transform var(--indicator-motion),
      width var(--indicator-motion),
      height var(--indicator-motion),
      opacity var(--expressive-effects-fast) var(--expressive-effects-ease);
  }
  .indicator:global([data-visible]) {
    opacity: 1;
  }
  .indicator:global([data-snap]) {
    transition: none;
  }
  .tree-link {
    display: flex;
    align-items: center;
    gap: 5px;
    min-block-size: 44px;
    padding: 8px 12px;
    border-radius: var(--shape-full);
    color: var(--muted);
    line-height: 1.3;
    text-decoration: none;
    overflow-wrap: anywhere;
  }
  .tree-link:focus-visible {
    outline-offset: -2px;
  }
  .tree-link[aria-current] {
    background: var(--tonal);
    color: var(--on-tonal);
    font-weight: 600;
  }
  .branches:global([data-positioned]) .tree-link[aria-current] {
    background: transparent;
  }
  .project + .project {
    margin-block-start: 8px;
  }
  .project > summary {
    color: var(--on-surface);
    font-weight: 600;
  }
  summary {
    list-style: none;
    cursor: pointer;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  .nested {
    display: grid;
    gap: 3px;
    padding-block-start: 4px;
    padding-inline-start: 12px;
  }
  .command {
    font-family: ui-monospace, monospace;
    font-size: 0.8rem;
  }
  @media (min-width: 840px) and (min-height: 320px) {
    .tree {
      position: static;
      inline-size: 100%;
      min-block-size: 0;
      max-block-size: none;
      padding: 0;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      font-size: 0.95rem;
    }
    .tree-link {
      min-block-size: 38px;
      padding-block: 5px;
    }
    .command {
      font-size: 0.86rem;
    }
    .tree.expressive-popover {
      opacity: 1;
      visibility: visible;
      transform: none;
      transition: none;
      pointer-events: inherit;
    }
  }
</style>
