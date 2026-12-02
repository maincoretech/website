<script>
  import { browser } from '$app/environment';
  import { afterNavigate } from '$app/navigation';
  import { MediaQuery } from 'svelte/reactivity';
  import Tree from './Tree.svelte';
  import Icon from '$lib/ui/Icon.svelte';
  import { writePreference } from '$lib/site/storage.js';

  let { children } = $props();
  const desktop = new MediaQuery('(min-width: 840px) and (min-height: 320px)');
  let desktopOpen = $state(!browser || !document.documentElement.hasAttribute('data-reference-sidebar-collapsed'));
  let expanded = $state(false);
  let toggle;
  let shell;

  afterNavigate(() => {
    expanded = false;
  });

  function dismiss(event) {
    if (desktop.current) {
      if (desktopOpen && event.key === 'Escape' && shell.contains(event.target)) {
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
      >
        <Icon name="menu" />
      </button>
      <div class="sidebar-surface" inert={desktop.current && !desktopOpen}>
        <Tree open={desktop.current ? desktopOpen : expanded} />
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
