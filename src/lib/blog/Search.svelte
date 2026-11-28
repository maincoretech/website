<script>
  import { browser } from '$app/environment';
  import { afterNavigate, goto } from '$app/navigation';
  import { page } from '$app/state';
  import { labels } from '$lib/site/labels.js';
  import Icon from '$lib/site/Icon.svelte';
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
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    focused = false;
    const url = new URL(event.currentTarget.href);
    const current = ++selection;
    const query = resultSet.term;
    try {
      const { matchPattern } = await loadSearch();
      if (current !== selection) return;
      if (location.href !== url.href) await goto(url);
      if (current !== selection || location.href !== url.href) return;
      stopFlash?.();
      stopFlash = flashMatch(url, matchPattern(query));
    } catch {
      return;
    }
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

<div
  class="search"
  role="search"
  aria-label={$labels.search}
  onfocusin={enter}
  onfocusout={exit}
>
  <div class="field">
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
    {#if !focused && !term}<kbd class="shortcut" aria-hidden="true">{shortcut}</kbd>{/if}
  </div>
  <div class="dropdown expressive-popover" {id} bind:this={resultsPanel} data-open={expanded} inert={!expanded}>
    {#if resultTerm}
      {#if resultSet.term !== resultTerm}
        <span class="empty" role="status">{$labels.searching}</span>
      {:else if resultSet.items.length}
        <ul class="results" role="list">
          {#each resultSet.items as result (result.href)}
            <li>
              <a href={result.href} class="result" onclick={select}>
                {#if result.hl.inTitle}
                  <span class="result-title">{@html result.hl.html}</span>
                {:else}
                  <span class="result-title">{result.title}</span>
                  <span class="snippet">{@html result.hl.html}</span>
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
    --search-height: 48px;
    --search-outline: 2px;
    position: relative;
    width: min(100%, 260px);
  }
  .field { position: relative; display: flex; align-items: center; height: var(--search-height); }
  .symbol { position: absolute; inset-inline-start: 14px; display: flex; color: var(--muted); pointer-events: none; }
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
  .input::placeholder { color: var(--muted); }
  .input:focus-visible { outline: var(--search-outline) solid var(--accent); outline-offset: var(--search-outline); }
  .shortcut {
    position: absolute;
    inset-inline-end: 14px;
    color: var(--subtle);
    font: .72rem system-ui, sans-serif;
    pointer-events: none;
    white-space: nowrap;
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
    padding: 6px;
    border-radius: 20px;
    background: var(--surface);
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
    border-radius: 14px;
    color: var(--on-surface);
    font: .93rem/1.45 system-ui, sans-serif;
    overflow-wrap: anywhere;
  }
  .result:focus-visible { outline-offset: -2px; background: var(--tonal); }
  .result-title { font-weight: 600; }
  .snippet { display: block; font-size: .83rem; margin-top: 4px; color: var(--muted); line-height: 1.5; }
  .empty { display: block; padding: 12px; font-size: .82rem; }
  .search :global(mark) { color: var(--accent); background: var(--tonal); border-radius: 2px; }
  @media (hover: hover) { .result:hover { background: var(--tonal); } }
  @media (max-width: 620px) {
    .search { --search-height: 44px; }
    .symbol { inset-inline-start: 10px; }
    .symbol :global(svg) { width: 16px; height: 16px; }
    .input { padding-inline: 32px 14px; }
    .shortcut { display: none; }
  }
  @media (pointer: coarse), (max-width: 480px) {
    .input { padding-inline-end: 14px; font-size: 16px; }
    .shortcut { display: none; }
  }
</style>
