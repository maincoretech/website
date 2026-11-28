<script>
  import Giscus from './Giscus.svelte';
  import { labels } from '$lib/site/labels.js';
  import { motionAllowed } from '$lib/site/motion.js';
  import Icon from '$lib/site/Icon.svelte';
  import { ripple } from '$lib/site/ripple.js';
  import Meta from '$lib/site/Meta.svelte';
  import Contents from './Contents.svelte';
  import './article.css';
  let { meta = {}, articleKey, children } = $props();
  let body = $state();
  let heading;
  const date = $derived(meta.date ? new Date(meta.date).toISOString().slice(0, 10) : '');

  function backToTop() {
    heading.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: motionAllowed() ? 'smooth' : 'instant' });
  }
</script>

<Meta title={(meta.titleEn ?? meta.title ?? articleKey) + ' · maincore'}
  description={meta.descriptionEn ?? meta.description ?? meta.titleEn ?? meta.title ?? articleKey} article date={meta.date} />
<article>
  <header class="article-heading">
    <h1 bind:this={heading} tabindex="-1">{meta.title ?? articleKey}</h1>
    <div class="article-meta"><span>{meta.author ?? ''}{meta.author && date ? ' · ' : ''}<time datetime={date || undefined}>{date}</time></span></div>
  </header>
  <Contents {body} routeKey={articleKey} />
  <div class="article-body">
    <div class="prose" bind:this={body}>{@render children()}</div>
    <div class="article-end">
      <a class="article-license" lang="en" href="https://creativecommons.org/licenses/by-nc-nd/4.0/" rel="license">CC BY-NC-ND 4.0</a>
      <button type="button" class="article-top icon-button press" aria-label={$labels.backToTop}
        title={$labels.backToTop} onclick={backToTop} use:ripple>
        <Icon name="arrow" size={18} />
      </button>
    </div>
    {#key articleKey}<Giscus />{/key}
  </div>
</article>
<style>
  .article-end {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-block: 32px;
    padding-block-start: 18px;
    border-block-start: 1px solid var(--outline-muted, #304650);
    color: var(--subtle, #91aab8);
  }
  .article-license { font-size: .78rem; }
  .article-top {
    width: 44px;
    height: 44px;
    border: 0;
    background: var(--surface);
    color: var(--accent);
  }
  .article-top :global(svg) { transform: rotate(-90deg); }
</style>
