<script>
  import Meta from '$lib/site/Meta.svelte';
  import Icon from '$lib/site/Icon.svelte';
  import { ripple } from '$lib/site/ripple.js';
  import { contactEmail } from '$lib/site/config.js';
  import { timeline } from './timeline.js';
  import './timeline.css';

  const shortDate = (date) => date.slice(5).replace('-', '.');
</script>

<Meta title="about · maincore" description="About maincore, including contact information and the team's history." />
<div class="page">
  <h1 class="visually-hidden" lang="en">about</h1>

  <section class="section-heading contact" aria-labelledby="contact-title">
    <h2 id="contact-title" lang="en">contact</h2>
    <a
      class="icon-button action press"
      href={'mailto:' + contactEmail}
      aria-label={contactEmail}
      title={contactEmail}
      use:ripple><Icon name="mail" /></a
    >
  </section>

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
