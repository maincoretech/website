<script>
  import { browser } from '$app/environment';
  import { afterNavigate, goto } from '$app/navigation';
  import { page } from '$app/state';
  import { labels } from '$lib/site/labels.js';
  import Icon from '$lib/site/Icon.svelte';
  import { ripple } from '$lib/site/ripple.js';
  import { flashMatch } from './flash.js';

  let query = $state('');
  let resultSet = $state.raw({ term: '', items: [] });
  let focused = $state(false);
  let input = $state();
  let resultsPanel = $state();
  let searchModule;
  let blurTimer;
  let stopFlash;
  let selection = 0;

  const componentId = $props.id();
  const id = componentId + '-results';
  const term = $derived(query.trim());
  const resultTerm = $derived(term || resultSet.term);
  const expanded = $derived(focused && Boolean(term));
  const shortcut = browser && /Mac/i.test(navigator.platform) ? '⌘K' : 'Ctrl+K';

  function loadSearch() {
    searchModule ??= import('./search.js').catch((error) => {
      searchModule = undefined;
      throw error;
    });
    return searchModule;
  }

  $effect(() => {
    const requested = term;
    let cancelled = false;
    if (requested) {
      loadSearch()
        .then(({ search }) => (cancelled ? [] : search(requested)))
        .then(
          (items) => {
            if (!cancelled) resultSet = { term: requested, items };
          },
          () => {
            if (!cancelled) resultSet = { term: requested, items: [] };
          }
        );
    }
    return () => {
      cancelled = true;
    };
  });

  $effect(() => {
    page.url.pathname;
    focused = false;
  });

  afterNavigate(() => stopFlash?.());
  $effect(() => () => {
    clearTimeout(blurTimer);
    stopFlash?.();
    selection++;
  });

  async function select(event) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    focused = false;
    const url = new URL(event.currentTarget.href);
    const current = ++selection;
    const query = resultSet.term;
    const fromKeyboard = event.detail === 0;
    try {
      const { matchPattern } = await loadSearch();
      if (current !== selection) return;
      if (location.href !== url.href) await goto(url);
      if (current !== selection || location.href !== url.href) return;
      stopFlash?.();
      stopFlash = flashMatch(url, matchPattern(query), fromKeyboard);
    } catch {
      return;
    }
  }

  function clearQuery() {
    query = '';
    input?.focus();
  }

  function enter() {
    clearTimeout(blurTimer);
    focused = true;
  }

  function exit(event) {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    blurTimer = setTimeout(() => (focused = false), 150);
  }

  function handleKeys(event) {
    if (event.isComposing) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !event.defaultPrevented) {
      event.preventDefault();
      input?.focus();
      enter();
      return;
    }
    if (event.target !== input && !resultsPanel?.contains(event.target)) return;
    if (event.key === 'Escape' && focused) {
      if (event.target !== input) input?.focus();
      focused = false;
      event.preventDefault();
    } else {
      moveBetweenResults(event);
    }
  }

  function moveBetweenResults(event) {
    if (!expanded || resultSet.term !== term) return;
    if (event.key === 'Enter' && event.target === input) {
      event.preventDefault();
      resultsPanel?.querySelector('a')?.click();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const links = [...(resultsPanel?.querySelectorAll('a') ?? [])];
    if (!links.length) return;
    const index = links.indexOf(event.target);
    if (event.target !== input && index < 0) return;
    const next = index + (event.key === 'ArrowDown' ? 1 : -1);
    event.preventDefault();
    (next < 0 ? input : links[Math.min(next, links.length - 1)])?.focus();
  }
</script>

<svelte:window onkeydown={handleKeys} />

<div class="search" role="search" aria-label={$labels.search} onfocusin={enter} onfocusout={exit}>
  <div class="field" class:has-query={Boolean(query)}>
    <span class="symbol"><Icon name="search" /></span>
    <input
      bind:this={input}
      bind:value={query}
      type="text"
      inputmode="search"
      class="input"
      placeholder={$labels.search}
      aria-label={$labels.search}
      aria-controls={expanded ? id : undefined}
      aria-keyshortcuts="Meta+K Control+K"
      autocomplete="off"
      onclick={() => (focused = true)}
      oninput={() => (focused = true)}
    />
    {#if query}
      <button
        type="button"
        class="clear icon-button press"
        aria-label={$labels.clearSearch}
        onclick={clearQuery}
        use:ripple><Icon name="close" size={20} /></button
      >
    {/if}
    <kbd class="shortcut" class:visible={!query && !focused} aria-hidden="true">{shortcut}</kbd>
  </div>
  <div class="dropdown expressive-popover" {id} bind:this={resultsPanel} data-open={expanded} inert={!expanded}>
    {#if resultTerm}
      {#if resultSet.term !== resultTerm}
        <span class="empty" role="status">{$labels.searching}</span>
      {:else if resultSet.items.length}
        <ul class="results" role="list">
          {#each resultSet.items as result (result.href)}
            <li>
              <a href={result.href} class="result press" onclick={select} use:ripple>
                <span class="result-title">{@html result.title}</span>
                {#if result.snippet}
                  <span class="snippet">{@html result.snippet}</span>
                {/if}
              </a>
            </li>
          {/each}
        </ul>
      {:else}
        <span class="empty" role="status">{$labels.noResults}</span>
      {/if}
    {/if}
  </div>
</div>

<style>
  .search {
    --search-outline: 2px;
    position: relative;
    width: min(100%, var(--search-width, 260px));
  }
  .field {
    position: relative;
    display: flex;
    align-items: center;
    height: var(--control-height);
  }
  .symbol {
    position: absolute;
    inset-inline-start: 14px;
    display: flex;
    color: var(--muted);
    pointer-events: none;
  }
  .input {
    width: 100%;
    height: 100%;
    padding-inline: 44px 54px;
    border: 0;
    border-radius: 24px;
    background: var(--surface);
    color: var(--on-surface);
    font: inherit;
  }
  .input::placeholder {
    color: var(--muted);
  }
  .input:focus-visible {
    outline: var(--search-outline) solid var(--accent);
    outline-offset: var(--search-outline);
  }
  .clear {
    position: absolute;
    inset-inline-end: 0;
    border: 0;
    background: transparent;
    color: var(--muted);
  }
  .search .clear:focus-visible {
    outline-offset: -4px;
  }
  .has-query .input {
    padding-inline-end: var(--control-height);
  }
  .shortcut {
    position: absolute;
    inset-inline-end: 14px;
    color: var(--subtle);
    font:
      var(--label-size) system-ui,
      sans-serif;
    pointer-events: none;
    white-space: nowrap;
    opacity: 0;
    transition: opacity var(--expressive-effects-fast) var(--expressive-effects-ease);
  }
  .shortcut.visible {
    opacity: 1;
  }
  .dropdown {
    position: absolute;
    inset-block-start: calc(100% + 8px);
    inset-inline-end: 0;
    z-index: 150;
    display: flex;
    flex-direction: column;
    width: min(400px, calc(100vw - 40px));
    max-height: min(56svh, 440px);
    overflow: clip;
    padding: var(--popover-padding);
    border-radius: var(--shape-popover);
    background: var(--surface-high);
    box-shadow: 0 8px 28px rgb(0 0 0 / 28%);
  }
  .results {
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    list-style: none;
  }
  .result {
    display: block;
    padding: 12px;
    border-radius: calc(var(--shape-popover) - var(--popover-padding));
    color: var(--on-surface);
    font:
      0.93rem/1.45 system-ui,
      sans-serif;
    overflow-wrap: anywhere;
  }
  .result:focus-visible {
    outline-offset: -2px;
    background: var(--tonal);
    color: var(--on-tonal);
  }
  .result-title {
    font-weight: 600;
  }
  .snippet {
    display: block;
    font-size: 0.83rem;
    margin-top: 4px;
    color: var(--muted);
    line-height: 1.5;
  }
  .empty {
    display: block;
    padding: 12px;
    font-size: 0.82rem;
  }
  .search :global(mark) {
    color: var(--accent);
    background: var(--tonal);
    border-radius: 2px;
  }
  @media (max-width: 620px) {
    .symbol {
      inset-inline-start: 10px;
    }
    .symbol :global(svg) {
      width: 16px;
      height: 16px;
    }
    .input {
      padding-inline: 32px 14px;
    }
    .shortcut {
      display: none;
    }
  }
  @media (max-width: 420px) {
    .has-query .symbol {
      display: none;
    }
    .has-query .input {
      padding-inline-start: 12px;
    }
  }
  @media (pointer: coarse), (max-width: 480px) {
    .input {
      padding-inline-end: 14px;
      font-size: 16px;
    }
    .shortcut {
      display: none;
    }
  }

  @media (max-width: 460px) {
    .search:not(:focus-within) {
      width: min(100%, var(--control-height));
    }
    .search:not(:focus-within) .input {
      padding: 0;
      color: transparent;
      cursor: pointer;
    }
    .search:not(:focus-within) .input::placeholder {
      color: transparent;
    }
    .search:not(:focus-within) .symbol {
      inset-inline-start: 50%;
      transform: translateX(-50%);
    }
    .search:not(:focus-within) .clear {
      display: none;
    }
    .search:focus-within .field {
      position: absolute;
      inset: calc((var(--header-height) - var(--control-height)) / 2) var(--shell-gutter) auto;
    }
  }
</style>
