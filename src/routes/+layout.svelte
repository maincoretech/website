<script>
  import '../app.css';
  import '$lib/site/site.css';
  import { navigating, page } from '$app/state';
  import { afterNavigate, onNavigate } from '$app/navigation';
  import { onMount, setContext } from 'svelte';
  import { fly } from 'svelte/transition';
  import { labels, initLanguage } from '$lib/site/labels.js';
  import { githubUrl } from '$lib/site/config.js';
  import Search from '$lib/blog/Search.svelte';
  import Icon from '$lib/site/Icon.svelte';
  import { navigationLinks, outlineContext, sectionForPath } from '$lib/site/navigation.js';
  import { ripple } from '$lib/site/ripple.js';
  import { createRouteMotion, motionAllowed } from '$lib/site/motion.js';
  import { works } from './works/works.js';

  let { data, children } = $props();
  const pending = $derived(Boolean(navigating.to && navigating.to.url.pathname !== page.url.pathname));
  let main = $state();
  let footerSlot;
  let outline = $state.raw();

  setContext(outlineContext, (snippet) => {
    outline = snippet;
    return () => {
      if (outline === snippet) outline = undefined;
    };
  });

  const section = $derived(sectionForPath(page.url.pathname));
  const selectedIndex = $derived(navigationLinks.findIndex(({ href }) => section === href));
  const indexLink = $derived(navigationLinks.find(({ href }) => href === page.url.pathname));
  const sectionTitle = $derived(indexLink?.title ?? indexLink?.label);
  const isHome = $derived(page.url.pathname === '/');
  const isIndex = $derived(isHome || Boolean(sectionTitle));
  const needsWorkArt = $derived(page.url.pathname === '/works' || navigating.to?.url.pathname === '/works');
  const buildTime = $derived(data.buildTime);
  let buildTimeFormat = $state.raw();
  const buildTimeLabel = $derived(
    buildTimeFormat?.format(new Date(buildTime)) ?? buildTime.slice(0, 19).replace('T', ' ') + ' UTC'
  );

  onMount(() => {
    initLanguage();
    buildTimeFormat = new Intl.DateTimeFormat('sv-SE', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'shortOffset'
    });
  });
  onNavigate(({ to }) => {
    if (!footerSlot || !indexLink || !to || !motionAllowed()) return;
    if (navigationLinks.some(({ href }) => href === to.url.pathname)) return;

    // Keep an exiting footer at its original viewport position as the article takes over.
    const { top, left, width } = footerSlot.getBoundingClientRect();
    footerSlot.style.setProperty('--footer-top', top + 'px');
    footerSlot.style.setProperty('--footer-left', left + 'px');
    footerSlot.style.setProperty('--footer-width', width + 'px');
  });
  const animateRoute = createRouteMotion(() => main?.querySelector('[data-route-content]') ?? main);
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

<div class="site">
  <a class="skip" href="#site-content">{$labels.skip}</a>
  <div
    class="shell"
    class:home={isHome}
    class:index={isIndex}
    class:section-index={Boolean(sectionTitle)}
    class:blog-article={section === '/blog' && !indexLink}
    class:reference-shell={section === '/reference' && !sectionTitle}
  >
    {#each navigationLinks as { label, title = label } (label)}
      <span class="watermark" class:is-current={sectionTitle === title} data-title={title} lang="en" aria-hidden="true"
        >{title}</span
      >
    {/each}
    <header class="header">
      <a
        href="/"
        class="icon-button press brand"
        aria-label={'maincore · ' + $labels.backHome}
        use:ripple
        data-sveltekit-preload-code="viewport"
      >
        <img src="/favicon.svg" alt="" width="24" height="24" />
      </a>
      <nav
        class="nav"
        aria-label={$labels.navigation}
        lang="en"
        data-sveltekit-preload-code="viewport"
        data-sveltekit-keepfocus
        class:has-selection={selectedIndex >= 0}
        style:--selected-index={Math.max(0, selectedIndex)}
      >
        {#each navigationLinks as { href, label, icon } (href)}
          <a
            {href}
            class="icon-button press"
            aria-label={label}
            aria-current={section === href ? 'page' : undefined}
            use:ripple={0.24}
          >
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

    <main
      id="site-content"
      class="main"
      class:route-pending={pending}
      bind:this={main}
      tabindex="-1"
      aria-busy={pending || undefined}
    >
      {@render children()}
    </main>

    {#if indexLink}
      <div class="footer-slot" bind:this={footerSlot}>
        <footer class="footer" transition:fly={{ y: '100%', opacity: 1, duration: motionAllowed() ? 180 : 0 }}>
          <span>© maincore</span>
          <span class="build-time"
            ><span lang="en">build time</span><time datetime={buildTime}>{buildTimeLabel}</time></span
          >
          <a href={githubUrl} class="icon-button press" aria-label="GitHub" title="GitHub" use:ripple>
            <Icon name="github" size={17} />
          </a>
        </footer>
      </div>
    {/if}
  </div>
</div>
