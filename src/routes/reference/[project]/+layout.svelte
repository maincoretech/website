<script>
  import { browser } from '$app/environment';
  import { afterNavigate } from '$app/navigation';
  import { page } from '$app/state';
  import { untrack } from 'svelte';
  import { MediaQuery } from 'svelte/reactivity';
  import { projects } from '$lib/reference/catalog.js';
  import Icon from '$lib/site/Icon.svelte';
  import { ripple } from '$lib/site/ripple.js';
  import { writePreference } from '$lib/site/storage.js';

  let { children } = $props();
  const desktop = new MediaQuery('(min-width: 840px) and (min-height: 320px)');
  let desktopOpen = $state(!browser || !document.documentElement.hasAttribute('data-reference-sidebar-collapsed'));
  let expanded = $state(false);
  let toggle;
  let shell;
  let tree;
  const current = $derived(page.url.pathname);
  const hash = $derived(page.url.hash);
  const initialPath = untrack(() => page.url.pathname);

  afterNavigate(() => {
    expanded = false;
  });

  function dismiss(event) {
    if (desktop.current) {
      if (desktopOpen && event.key === 'Escape' && tree?.contains(event.target)) {
        setDesktopOpen(false);
        toggle.focus();
      }
      return;
    }
    if (!expanded) return;
    if (event.type === 'keydown') {
      if (event.key !== 'Escape' || !shell.contains(event.target)) return;
      toggle.focus();
    } else if (shell.contains(event.target)) {
      return;
    }
    expanded = false;
  }

  function setDesktopOpen(open) {
    desktopOpen = open;
    document.documentElement.toggleAttribute('data-reference-sidebar-collapsed', !open);
    writePreference('reference-sidebar', open ? 'expanded' : 'collapsed');
  }

  function toggleTree() {
    if (desktop.current) setDesktopOpen(!desktopOpen);
    else expanded = !expanded;
    if (!(desktop.current ? desktopOpen : expanded)) return;

    const active = tree?.querySelector('[aria-current="location"], [aria-current="page"]');
    for (let group = active?.closest('details'); group; group = group.parentElement.closest('details')) {
      group.open = true;
    }
  }
</script>

<svelte:window onclick={dismiss} onkeydown={dismiss} />

<div class="reference">
  <div class="sidebar" bind:this={shell}>
    <div class="sidebar-panel">
      <button
        class="browse press"
        type="button"
        aria-label="参考文档"
        aria-expanded={desktop.current ? desktopOpen : expanded}
        aria-controls="reference-tree"
        bind:this={toggle}
        onclick={toggleTree}
        use:ripple
      >
        <Icon name="menu" />
      </button>
      <div class="sidebar-surface">
        <nav
          id="reference-tree"
          class="tree expressive-popover"
          data-open={expanded}
          aria-label="参考文档"
          lang="zh-Hans"
          inert={desktop.current && !desktopOpen}
          bind:this={tree}
        >
          {#each projects as project (project.href)}
            <details
              class="project"
              open={projects.length === 1 || initialPath === project.href || initialPath.startsWith(project.href + '/')}
            >
              <summary class="tree-link press" use:ripple>
                <span>{project.title}</span>
                <span class="expressive-chevron"><Icon name="chevron-down" size={16} /></span>
              </summary>
              <div class="nested">
                <a
                  href={project.href}
                  class="tree-link press"
                  aria-current={current === project.href ? 'page' : undefined}
                  use:ripple
                >
                  概览
                </a>
                {#each project.groups as [group, topics] (group)}
                  <details open={topics.some(({ href }) => initialPath === href)}>
                    <summary class="tree-link press" use:ripple>
                      <span>{group}</span>
                      <span class="expressive-chevron"><Icon name="chevron-down" size={16} /></span>
                    </summary>
                    <div class="nested">
                      {#each topics as topic (topic.href)}
                        {#if topic.commands.length}
                          <details open={initialPath === topic.href}>
                            <summary class="tree-link press" use:ripple>
                              <span>{topic.title.replace('语句 · ', '')}</span>
                              <span class="expressive-chevron"><Icon name="chevron-down" size={16} /></span>
                            </summary>
                            <div class="nested">
                              <a
                                href={topic.href}
                                class="tree-link press"
                                aria-current={current === topic.href && !hash ? 'page' : undefined}
                                use:ripple
                              >
                                查看整组
                              </a>
                              {#each topic.commands as command (command.id)}
                                {@const anchor = '#' + command.id}
                                <a
                                  href={topic.href + anchor}
                                  class="tree-link command press"
                                  aria-current={current === topic.href && hash === anchor ? 'location' : undefined}
                                  use:ripple>{command.names.join(' / ')}</a
                                >
                              {/each}
                            </div>
                          </details>
                        {:else}
                          <a
                            href={topic.href}
                            class="tree-link press"
                            aria-current={current === topic.href ? 'page' : undefined}
                            use:ripple
                          >
                            {topic.title}
                          </a>
                        {/if}
                      {/each}
                    </div>
                  </details>
                {/each}
              </div>
            </details>
          {/each}
        </nav>
      </div>
    </div>
  </div>
  <div class="reading" data-route-content>
    {@render children()}
  </div>
</div>

<style>
  .reference {
    --browse-offset: calc(var(--control-height) + 8px);
    isolation: isolate;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    min-inline-size: 0;
  }
  .sidebar,
  .reading {
    grid-area: 1 / 1;
  }
  .sidebar {
    position: relative;
    z-index: 3;
    align-self: start;
    justify-self: center;
    inline-size: min(100%, var(--article-width));
    margin-block-start: var(--article-inset);
    pointer-events: none;
  }
  .sidebar-surface {
    display: contents;
  }
  .browse {
    display: grid;
    place-items: center;
    inline-size: var(--control-height);
    block-size: var(--control-height);
    margin-inline-start: var(--browse-offset);
    padding: 0;
    border: 0;
    border-radius: var(--shape-full);
    background: var(--surface);
    color: var(--on-surface);
    cursor: pointer;
    pointer-events: auto;
  }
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
  .reading {
    position: relative;
    min-inline-size: 0;
  }
  .reading :global(.prose :is(h2, h3)[id] > code) {
    padding: 0;
    background: transparent;
    color: inherit;
  }

  @media (min-width: 840px) and (min-height: 320px) {
    .reference {
      --sidebar-width: clamp(216px, 21vw, 288px);
      --control-inset: calc((var(--rail-width) - var(--control-height)) / 2);
      --sidebar-motion: var(--expressive-spatial-default) var(--expressive-effects-ease);
      container-type: inline-size;
      min-block-size: 100%;
    }
    .sidebar {
      align-self: stretch;
      justify-self: start;
      inline-size: var(--sidebar-width);
      margin: 0;
    }
    .sidebar-panel {
      position: sticky;
      inset-block-start: 0;
      block-size: min(100%, 100svh);
    }
    .sidebar-surface {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      padding: calc(var(--top-inset) + var(--control-height) + 8px) var(--control-inset) 12px;
      border-inline-end: 1px solid var(--outline-muted);
      background: var(--surface-low);
      clip-path: inset(0 round 0px);
      transition:
        clip-path var(--sidebar-motion),
        opacity var(--expressive-effects-fast) var(--expressive-effects-ease),
        visibility 0s;
      pointer-events: auto;
    }
    :global(html[data-reference-sidebar-collapsed]) .sidebar-surface {
      clip-path: inset(
        var(--top-inset) calc(100% - var(--control-inset) - var(--control-height))
          calc(100% - var(--top-inset) - var(--control-height)) var(--control-inset) round
          calc(var(--control-height) / 2)
      );
      opacity: 0;
      visibility: hidden;
      transition-delay:
        0s, calc(var(--expressive-spatial-default) - var(--expressive-effects-fast)), var(--expressive-spatial-default);
      pointer-events: none;
    }
    .browse {
      position: absolute;
      z-index: 1;
      inset: var(--top-inset) auto auto var(--control-inset);
      margin-inline-start: 0;
      translate: calc(var(--sidebar-width) - 2 * var(--control-inset) - var(--control-height)) 0;
      transition: translate var(--sidebar-motion);
      pointer-events: auto;
    }
    .browse :global(svg) {
      inline-size: var(--rail-icon-size);
      block-size: var(--rail-icon-size);
    }
    :global(html[data-reference-sidebar-collapsed]) .browse {
      background: transparent;
      color: var(--muted);
      translate: 0 0;
    }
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
    .reading {
      inline-size: min(var(--content-width), 100cqi - var(--sidebar-width) - 2 * var(--content-gutter));
      margin-inline: auto;
      translate: calc(var(--sidebar-width) / 2) 0;
      transition: translate var(--sidebar-motion);
    }
    :global(html[data-reference-sidebar-collapsed]) .reading {
      translate: 0 0;
    }
  }
</style>
