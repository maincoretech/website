<script>
  import { projects } from '$lib/reference/catalog.js';
  import Icon from '$lib/site/Icon.svelte';
  import Meta from '$lib/site/Meta.svelte';
  import { ripple } from '$lib/site/ripple.js';
</script>

<Meta title="reference · maincore" description="Syntax and project references from maincore." />
<div class="page">
  <h1 class="visually-hidden" lang="en">reference</h1>
  <ul class="projects" role="list">
    {#each projects as project (project.href)}
      <li>
        <a class="project featured press" href={project.href} use:ripple data-sveltekit-preload-data="hover">
          <strong>{project.title}</strong>
          {#if project.description}<span class="excerpt" lang="zh-Hans">{project.description}</span>{/if}
          <span class="featured-arrow"><Icon name="arrow" /></span>
        </a>
      </li>
    {/each}
  </ul>
</div>

<style>
  .projects {
    display: grid;
    gap: 12px;
    padding: 0;
    list-style: none;
  }
  .project {
    grid-template-areas: 'title arrow' 'excerpt arrow';
    margin: 0;
  }
</style>
