<script>
  import Meta from '$lib/site/Meta.svelte';
  import Icon from '$lib/ui/Icon.svelte';
  import { contactEmail } from '$lib/site/config.js';
  import { timeline } from '$lib/content/timeline.js';
  import '$lib/ui/cards.css';
  import './timeline.css';

  const shortDate = (date) => date.slice(5).replace('-', '.');
</script>

<Meta title="about · maincore" description="About maincore, including contact information and the team's history." />
<div class="page">
  <h1 class="visually-hidden" lang="en">about</h1>

  <a
    class="card contact press"
    href={'mailto:' + contactEmail}
    aria-label={'contact · ' + contactEmail}
    title={contactEmail}
  >
    <h2 class="card-title" lang="en">contact</h2>
    <span class="card-arrow"><Icon name="mail" size={18} /></span>
  </a>

  <section aria-labelledby="timeline-title">
    <div class="section-heading">
      <h2 id="timeline-title" lang="en">timeline</h2>
    </div>

    <ol class="timeline" role="list" lang="zh-Hans">
      {#each timeline as { year, events } (year)}
        <li>
          <h3 class="timeline-year">{year ?? '很久以前'}</h3>
          <ol class="timeline-entries" role="list" aria-label={year ? year + ' 年事件' : '早期事件'}>
            {#each events as { id, date, end, part, text } (id)}
              <li {id} class="timeline-event">
                {#if date}
                  <span class="timeline-date">
                    <time datetime={date}>{shortDate(date)}{part ? ' ' + part : ''}</time>{#if end}–<time datetime={end}
                        >{shortDate(end)}</time
                      >{/if}
                  </span>
                {/if}
                <p>{text}</p>
              </li>
            {/each}
          </ol>
        </li>
      {/each}
    </ol>
  </section>
</div>
