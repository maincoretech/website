<script>
  import Meta from '$lib/site/Meta.svelte';
  import Icon from '$lib/site/Icon.svelte';
  import { ripple } from '$lib/site/ripple.js';
</script>

<Meta title="maincore" description="Meet the people behind maincore, our visual novel engine Kēne, and the tools we build for making games." />

<section class="intro" aria-labelledby="home-title" lang="zh-Hans">
  <div class="copy">
    <h1 id="home-title" lang="en">maincore</h1>
    <p>我们最早是一起玩 Minecraft 的几个朋友，在一台小服务器上搭过一个地球。后来想做自己的视觉小说，sfg 开始写故事大纲，shiftz 着手做引擎和图像。</p>
    <p>现在，我们用 Kēne 把剧本里的对白和演出搬上屏幕，也做一些自己会用的工具。Hakutaku 用来打包游戏资源，Krose 则是一件采样乐器。</p>
    <div class="links">
      <a href="/works" class="press" use:ripple>看作品 <Icon name="arrow" size={18} /></a>
      <a href="/about" class="press" use:ripple>关于我们</a>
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
    font: 600 clamp(62px, 8vw, 124px)/.96 Georgia, var(--font-serif);
    letter-spacing: -.065em;
  }
  p { max-width: 36em; margin: 0; color: var(--muted); font-size: 1.06rem; line-height: 1.85; }
  p + p { margin-top: .7em; }
  .links { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-top: 24px; }
  .links a {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding-inline: 18px;
    border-radius: 22px;
    color: var(--accent);
  }
  .links a:first-child { background: var(--tonal); }
  @media (max-width: 620px) {
    .intro::before {
      inset-inline-end: -9%;
      inset-block-end: -4%;
      width: 116%;
    }
  }
</style>
