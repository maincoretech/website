<script>
  import Meta from '$lib/site/Meta.svelte';
  import Icon from '$lib/ui/Icon.svelte';
  import { works } from '$lib/content/works.js';
  import '$lib/ui/cards.css';
  import './works.css';
</script>

<Meta title="works · maincore" description="Explore maincore's projects and creative tools." />
<div class="page">
  <h1 class="visually-hidden" lang="en">works</h1>
  <ul class="works" role="list">
    {#each works as { id, name, category, art, href } (id)}
      <li {id}>
        <a {href} class="card work press">
          <div class="work-caption">
            <h2 class="card-title">{name}</h2>
            <span class="work-category" lang="en">{category}</span>
            <span class="card-arrow"><Icon name="external" size={18} /></span>
          </div>
          <img class="work-art" src={art} width="240" height="110" alt="" />
        </a>
      </li>
    {/each}
  </ul>
</div>
