<script>
  import { projects } from '$lib/content/references.js';
  import Featured from '$lib/ui/Featured.svelte';
  import Meta from '$lib/site/Meta.svelte';
</script>

<Meta title="reference · maincore" description="Syntax and project references from maincore." />
<div class="page">
  <h1 class="visually-hidden" lang="en">reference</h1>
  <ul class="projects" role="list">
    {#each projects as project (project.href)}
      <li><Featured entry={project} /></li>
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
</style>
