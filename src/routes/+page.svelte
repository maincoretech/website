<script>
  import Meta from '$lib/site/Meta.svelte';
  import Icon from '$lib/ui/Icon.svelte';
</script>

<Meta
  title="maincore"
  description="Meet the people behind maincore, our visual novel engine Kēne, and the tools we build for making games."
/>

<section class="intro" aria-labelledby="home-title" lang="zh-Hans">
  <div class="copy">
    <h1 id="home-title" lang="en">maincore</h1>
    <p>我们是一个非常小的团队，希望做一些好玩的东西</p>
    <div class="links">
      <a href="/works" class="pill tonal press">作品 <Icon name="arrow" size={18} /></a>
      <a href="/about" class="pill press">关于</a>
    </div>
  </div>
</section>

<style>
  .intro {
    position: relative;
    isolation: isolate;
    overflow: clip;
    flex: 1;
  }
  .intro::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset-inline-end: clamp(16px, 3vw, 56px);
    inset-block-end: -7%;
    width: min(98%, 118svh, 1260px);
    aspect-ratio: 1;
    background: color-mix(in srgb, var(--background) 95%, var(--accent));
    mask: url('/favicon.svg') center / contain no-repeat;
    transform: translateY(12%) rotate(-13deg);
    pointer-events: none;
  }
  .copy {
    width: min(100%, 47rem);
    padding: clamp(40px, 8svh, 96px) var(--shell-gutter) 20px;
    box-sizing: content-box;
    max-width: calc(100% - 2 * var(--shell-gutter));
  }
  h1 {
    margin-bottom: clamp(22px, 3.6svh, 36px);
    font:
      600 clamp(62px, 8vw, 124px)/0.96 Georgia,
      var(--font-serif);
    letter-spacing: -0.065em;
  }
  p {
    max-width: 36em;
    margin: 0;
    color: var(--muted);
    font-size: 1.06rem;
    line-height: 1.85;
  }
  p + p {
    margin-top: 0.7em;
  }
  .links {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 24px;
  }
  @media (min-width: 840px) {
    h1 {
      font-size: clamp(54px, 7vw, 104px);
    }
  }
  @media (max-width: 620px) {
    .intro::before {
      inset-inline-end: -9%;
      inset-block-end: -4%;
      width: 116%;
    }
  }
</style>
