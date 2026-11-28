<script>
  import '../app.css';
  import '$lib/site/site.css';
  import { navigating, page } from '$app/state';
  import { afterNavigate } from '$app/navigation';
  import { onMount, setContext } from 'svelte';
  import { labels, initLanguage } from '$lib/site/labels.js';
  import { githubUrl } from '$lib/site/config.js';
  import Search from '$lib/blog/Search.svelte';
  import Icon from '$lib/site/Icon.svelte';
  import { navigationLinks, outlineContext, sectionForPath } from '$lib/site/navigation.js';
  import { ripple } from '$lib/site/ripple.js';
  import { createRouteMotion } from '$lib/site/motion.js';
  import { works } from './works/works.js';

  let { children } = $props();
  const pending = $derived(Boolean(navigating.to && navigating.to.url.pathname !== page.url.pathname));
  let main = $state();
  let outline = $state.raw();

  setContext(outlineContext, (snippet) => {
    outline = snippet;
    return () => { if (outline === snippet) outline = undefined; };
  });

  const section = $derived(sectionForPath(page.url.pathname));
  const selectedIndex = $derived(navigationLinks.findIndex(({ href }) => section === href));
  const sectionTitle = $derived(page.url.pathname === section ? navigationLinks[selectedIndex]?.label : undefined);
  const isHome = $derived(page.url.pathname === '/');
  const isIndex = $derived(isHome || Boolean(sectionTitle));
  const needsWorkArt = $derived(page.url.pathname === '/works' || navigating.to?.url.pathname === '/works');
  const buildTime = __BUILD_TIME__;
  const buildTimeLabel = buildTime.slice(0, 16).replace('T', ' ') + ' UTC';

  onMount(initLanguage);
  const animateRoute = createRouteMotion(() => main);
  afterNavigate((navigation) => {
    animateRoute(navigation);
    const { from, to, type } = navigation;
    if (main && !to?.url.hash && from?.url.pathname !== to?.url.pathname && type !== 'enter' && type !== 'popstate') {
      if (document.activeElement?.matches('.nav a:focus-visible')) return;
      main.focus({ preventScroll: true });
    }
  });
</script>

<svelte:head>
  {#if needsWorkArt}
    {#each works as { art } (art)}<link rel="preload" as="image" href={art} />{/each}
  {/if}
</svelte:head>

<div class="site" class:route-pending={pending}>
  <a class="skip" href="#site-content">{$labels.skip}</a>
  <div class="shell" class:home={isHome} class:index={isIndex} class:section-index={Boolean(sectionTitle)}>
    {#each navigationLinks as { label } (label)}
      <span class="watermark" class:is-current={sectionTitle === label} data-title={label} lang="en" aria-hidden="true">{label}</span>
    {/each}
    <header class="header">
      <a href="/" class="icon-button press brand" aria-label={'maincore · ' + $labels.backHome}
        use:ripple data-sveltekit-preload-code="viewport">
        <img src="/favicon.svg" alt="" width="24" height="24" />
      </a>
      <nav class="nav" aria-label={$labels.navigation} lang="en" data-sveltekit-preload-code="viewport"
        data-sveltekit-keepfocus class:has-selection={selectedIndex >= 0} style:--selected-index={Math.max(0, selectedIndex)}>
        {#each navigationLinks as { href, label, icon } (href)}
          <a {href} class="icon-button press" aria-label={label}
            aria-current={section === href ? 'page' : undefined} use:ripple={0.24}>
            <Icon name={icon} />
          </a>
        {/each}
      </nav>
    </header>

    {#if !isHome}
      <div class="utilities">
        <div class="toolbar">
          <Search />
          {#if outline}{@render outline()}{/if}
        </div>
      </div>
    {/if}

    <main id="site-content" class="main" bind:this={main} tabindex="-1" aria-busy={pending || undefined}>
      {@render children()}
    </main>

    {#if !isHome}
      <footer class="footer">
        <span>© maincore</span>
        <span class="buildtime"><span lang="en">buildtime</span><time datetime={buildTime}>{buildTimeLabel}</time></span>
        <a href={githubUrl} class="icon-button press" aria-label="GitHub"
          title="GitHub" use:ripple>
          <Icon name="github" size={17} />
        </a>
      </footer>
    {/if}
  </div>
</div>
