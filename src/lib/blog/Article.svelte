<script>
  import { afterNavigate, beforeNavigate } from '$app/navigation';
  import { page } from '$app/state';
  import Giscus from './Giscus.svelte';
  import { labels } from '$lib/site/labels.js';
  import { motionAllowed } from '$lib/site/motion.js';
  import Icon from '$lib/site/Icon.svelte';
  import { ripple } from '$lib/site/ripple.js';
  import { readPreference, writePreference } from '$lib/site/storage.js';
  import Meta from '$lib/site/Meta.svelte';
  import Contents from './Contents.svelte';
  import './article.css';
  let { meta = {}, articleKey, reference = false, adjacent = [], children } = $props();
  let body = $state();
  let heading;
  const date = $derived(meta.date ? new Date(meta.date).toISOString().slice(0, 10) : '');
  const section = $derived(reference ? 'reference' : 'blog');
  const backLabel = $derived('back to ' + section);

  function savePosition(pathname = page.url.pathname) {
    writePreference('reading:' + pathname, String(Math.max(0, window.scrollY)));
  }

  beforeNavigate(({ from, to, willUnload }) => {
    if (from && (willUnload || from.url.pathname !== to?.url.pathname)) savePosition(from.url.pathname);
  });

  afterNavigate(({ from, to, type }) => {
    if (!to || to.url.hash || type === 'popstate' || from?.url.pathname === to.url.pathname) return;
    if (type === 'enter' && window.scrollY > 0) return;

    const top = Number(readPreference('reading:' + to.url.pathname));
    if (Number.isFinite(top) && top > 0) window.scrollTo({ top, behavior: 'instant' });
  });

  function backToTop() {
    heading.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: motionAllowed() ? 'smooth' : 'instant' });
  }
</script>

<svelte:window onpagehide={() => savePosition()} />
<svelte:document onvisibilitychange={() => document.hidden && savePosition()} />

<Meta
  title={(meta.titleEn ?? meta.title ?? articleKey) + ' · maincore'}
  description={meta.descriptionEn ?? meta.description ?? meta.titleEn ?? meta.title ?? articleKey}
  article={!reference}
  date={meta.date}
/>
<a
  href={'/' + section}
  class="article-back icon-button action press"
  lang="en"
  aria-label={backLabel}
  title={backLabel}
  use:ripple
>
  <Icon name="back" />
</a>
<Contents {body} routeKey={articleKey} />
<article>
  <header class="article-heading">
    <h1 bind:this={heading} tabindex="-1">{meta.heading ?? meta.title ?? articleKey}</h1>
    {#if meta.author || date || meta.reading?.count}
      <div class="article-meta">
        {#if meta.author || date}
          <span class="article-byline">
            {#if meta.author}<span>{meta.author}</span>{/if}
            {#if meta.author && date}<span aria-hidden="true">·</span>{/if}
            {#if date}<time datetime={date}>{date}</time>{/if}
          </span>
        {/if}
        {#if meta.reading?.count}
          <span class="article-reading">
            <span>{$labels.readingCount(meta.reading.count.toLocaleString('zh-CN'))}</span>
            <span aria-hidden="true">·</span>
            <span>{$labels.readingTime(meta.reading.minutes)}</span>
          </span>
        {/if}
      </div>
    {/if}
  </header>
  <div class="article-body">
    <div class="prose" bind:this={body}>{@render children()}</div>
    <div class="article-actions">
      <div class="article-end">
        <a
          class="icon-button press press-scale"
          lang="en"
          href="https://creativecommons.org/licenses/by-nc-nd/4.0/"
          rel="license"
          aria-label="CC BY-NC-ND 4.0"
          title="CC BY-NC-ND 4.0"
          use:ripple
        >
          <svg aria-hidden="true" width="20" height="20" viewBox="5.5 -3.5 64 64" fill="currentColor">
            <!-- Creative Commons press kit icon. -->
            <path
              fill-rule="evenodd"
              d="M37.441-3.5c8.951 0 16.572 3.125 22.857 9.372 3.008 3.009 5.295 6.448 6.857 10.314 1.561 3.867 2.344 7.971 2.344 12.314 0 4.381-.773 8.486-2.314 12.313-1.543 3.828-3.82 7.21-6.828 10.143-3.123 3.085-6.666 5.448-10.629 7.086-3.961 1.638-8.057 2.457-12.285 2.457s-8.276-.808-12.143-2.429c-3.866-1.618-7.333-3.961-10.4-7.027-3.067-3.066-5.4-6.524-7-10.372S5.5 32.767 5.5 28.5c0-4.229.809-8.295 2.428-12.2 1.619-3.905 3.972-7.4 7.057-10.486C21.08-.394 28.565-3.5 37.441-3.5z
               M37.557 2.272c-7.314 0-13.467 2.553-18.458 7.657-2.515 2.553-4.448 5.419-5.8 8.6-1.354 3.181-2.029 6.505-2.029 9.972 0 3.429.675 6.734 2.029 9.913 1.353 3.183 3.285 6.021 5.8 8.516 2.514 2.496 5.351 4.399 8.515 5.715 3.161 1.314 6.476 1.971 9.943 1.971 3.428 0 6.75-.665 9.973-1.999 3.219-1.335 6.121-3.257 8.713-5.771 4.99-4.876 7.484-10.99 7.484-18.344 0-3.543-.648-6.895-1.943-10.057-1.293-3.162-3.18-5.98-5.654-8.458C50.984 4.844 44.795 2.272 37.557 2.272z
               M37.156 23.187l-4.287 2.229c-.458-.951-1.019-1.619-1.685-2-.667-.38-1.286-.571-1.858-.571-2.856 0-4.286 1.885-4.286 5.657 0 1.714.362 3.084 1.085 4.113.724 1.029 1.791 1.544 3.201 1.544 1.867 0 3.181-.915 3.944-2.743l3.942 2c-.838 1.563-2 2.791-3.486 3.686-1.484.896-3.123 1.343-4.914 1.343-2.857 0-5.163-.875-6.915-2.629-1.752-1.752-2.628-4.19-2.628-7.313 0-3.048.886-5.466 2.657-7.257 1.771-1.79 4.009-2.686 6.715-2.686C32.604 18.558 35.441 20.101 37.156 23.187z
               M55.613 23.187l-4.229 2.229c-.457-.951-1.02-1.619-1.686-2-.668-.38-1.307-.571-1.914-.571-2.857 0-4.287 1.885-4.287 5.657 0 1.714.363 3.084 1.086 4.113.723 1.029 1.789 1.544 3.201 1.544 1.865 0 3.18-.915 3.941-2.743l4 2c-.875 1.563-2.057 2.791-3.541 3.686-1.486.896-3.105 1.343-4.857 1.343-2.896 0-5.209-.875-6.941-2.629-1.736-1.752-2.602-4.19-2.602-7.313 0-3.048.885-5.466 2.658-7.257 1.77-1.79 4.008-2.686 6.713-2.686C51.117 18.558 53.938 20.101 55.613 23.187z"
            />
          </svg>
        </a>
        <button
          type="button"
          class="article-top icon-button press press-scale"
          aria-label={$labels.backToTop}
          title={$labels.backToTop}
          onclick={backToTop}
          use:ripple
        >
          <Icon name="arrow" size={18} />
        </button>
      </div>
      {#if adjacent.some(Boolean)}
        <nav class="pagination" aria-label={$labels.articleNavigation}>
          {#each adjacent as page, index}
            {#if page}
              <a href={page.href} rel={index === 0 ? 'prev' : 'next'} class="press" class:next={index === 1} use:ripple>
                <Icon name={index === 0 ? 'back' : 'arrow'} size={18} />
                <span class="page-label">
                  <span>{index === 0 ? $labels.previousArticle : $labels.nextArticle}</span>
                  <strong>{page.title}</strong>
                </span>
              </a>
            {/if}
          {/each}
        </nav>
      {/if}
    </div>
    {#if !reference}
      {#key articleKey}<Giscus />{/key}
    {/if}
  </div>
</article>

<style>
  .article-back {
    display: grid;
  }
  .article-actions {
    --action-gap: 18px;
    margin-block-start: 32px;
    padding-block-start: var(--action-gap);
    border-block-start: 1px solid var(--outline-muted);
  }
  .article-end {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .article-end .icon-button {
    border: 0;
    background: var(--surface);
    color: var(--accent);
  }
  .article-top :global(svg) {
    transform: rotate(-90deg);
  }
  .pagination {
    margin-block-start: var(--action-gap);
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .pagination a {
    display: flex;
    align-items: center;
    gap: 10px;
    min-block-size: calc(var(--control-height) + 8px);
    padding: 4px 12px;
    border-radius: var(--shape-lg);
    background: var(--surface);
    color: var(--accent);
  }
  .pagination a :global(svg) {
    flex: none;
  }
  .pagination .next {
    grid-column: 2;
    flex-direction: row-reverse;
    text-align: end;
  }
  .page-label {
    display: grid;
    gap: 2px;
    min-inline-size: 0;
    font-size: var(--label-size);
    line-height: 1.25;
  }
  .page-label strong {
    overflow: hidden;
    color: var(--on-surface);
    font-size: 0.92rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
