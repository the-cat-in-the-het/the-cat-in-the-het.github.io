# Cat Tale 个人博客 — 项目交接文档

> 本文件用于把项目完整移交给另一个 AI。包含：需求背景、已定稿决策、技术栈、完整源码、资产、验证方法、踩坑记录、待办任务。
> 项目根目录：`D:\2workbuuddy\2026-12-12-21-03-41`
> 文档生成时间：2026-12-13

---

## 一、一句话概况

Cat Tale（中文副名「猫语小馆」）是一个给自己看的个人博客：雨夜咖啡馆视频作全屏背景，点击欢迎语后四张桌子的浮字导引依次浮现，点击桌子进入博客文章 / 作品集 / 相册 / 关于我四个板块。静态站点，中英双语，全程免费，第一版只做电脑桌面端。

---

## 二、需求背景与已定稿决策（不要擅自更改）

用户最初想仿照 `https://laoguan2026.github.io/`（Hugo + PaperMod）做个人博客，后来看中一张"咖啡馆四个桌子做导航"的 UI，最终需求演变为下面这套。**以下都是用户明确拍板的，改动前必须先问用户：**

| 项目 | 定稿内容 |
|---|---|
| 用途 | 给自己看，不是流量站；SEO / 评论 / 统计 / 订阅 / 变现都不做 |
| 预算 | 全程免费，不买域名、不买服务器 |
| 读者 | 主要在国内，接受 GitHub Pages 国内访问速度波动 |
| 品牌 | **Cat Tale / 猫语小馆**（站点名、页眉保留 Cat Tale，不改） |
| 画面招牌 | **保留原视频里的 Moonlight 字样**，不做替换。曾经做过 SVG 遮罩替换成 Cat Tale，用户认为生硬，已撤回 |
| 四板块 | 博客文章 Blog / 作品集 Portfolio / 相册 Gallery / 关于我 About，对应关系不变 |
| 板块导引形态 | 纯文字浮字（无卡片、无边框、无编号、无引导线），中文大字 + 英文小字，直接落在桌面上方 |
| 入场动效 | 点击入席后四组字逐个缓慢淡入，带轻微上浮 |
| 纵深透明度 | 按画面实际远近分层，近的字实、远的字虚。当前：博客 0.88 / 作品集 0.66 / 相册 1（最前最亮）/ 关于我 0.42 |
| 悬停规则 | 光标落在哪张桌子，该字提到完全不透明 + 暖金色光晕，其余三个统一压暗到 0.3；键盘聚焦效果等同悬停 |
| 移动端 | 第一期明确不做，用户接受 |
| 部署 | GitHub Pages，workflow 已备好，但**尚未推送仓库、未上线**（推送前需用户确认） |

原素材（用户文件，**不要修改**）：
- 背景视频：`D:\桌面\3470540601_extracted\wallpaper.mp4`（30 秒 / 61 MB / 2912x1632 / 60fps）
- 参考图：`D:\KimiData\kimi\tasks\2026-12-12\21-53-36-81f3ff33\CatTale-个人博客计划书.md`
- 用户每次会贴参考截图到 clipboard-images，注意辨认

---

## 三、技术栈

- **Astro 7.5.1**（静态输出，`output: 'static'`，`build.format: 'directory'`）
- 原生 CSS + TypeScript（无 UI 框架）
- Node 22，npm
- 视频处理：`@ffmpeg-installer/ffmpeg`（**不要用 ffmpeg-static，本机架构不兼容**）
- 验证：`playwright` + 本机 Edge（`C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`）
- 图片处理：`sharp`（曾用于生成替换招牌的封面，现已停用，脚本保留在 scripts/prepare-poster.mjs）

`package.json`：
```json
{
  "name": "cat-tale",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "astro dev --host 127.0.0.1",
    "build": "astro build",
    "preview": "astro preview --host 127.0.0.1",
    "astro": "astro"
  },
  "dependencies": {
    "astro": "^7.5.1"
  },
  "devDependencies": {
    "@ffmpeg-installer/ffmpeg": "^1.1.0",
    "playwright": "^1.66.0",
    "typescript": "^7.0.2"
  }
}
```

`astro.config.mjs`：
```js
import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  build: {
    format: 'directory',
  },
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
});
```

`tsconfig.json`：Astro 默认配置（继承 `astro/tsconfigs/strict`）。

---

## 四、完整文件树

```
D:\2workbuuddy\2026-12-12-21-03-41\
├── astro.config.mjs
├── package.json / package-lock.json
├── tsconfig.json
├── .gitignore
├── .github/workflows/deploy.yml
├── CatTale-项目交接文档.md          ← 本文件
├── public/
│   ├── favicon.svg
│   └── media/
│       ├── cattale-cafe.mp4          (5.0 MB, 9 秒循环)
│       ├── cattale-cafe.webm         (11 MB)
│       └── cattale-cafe-poster.jpg   (972 KB)
├── scripts/
│   ├── prepare-video.mjs            视频压缩循环（在用）
│   ├── prepare-poster.mjs           招牌替换封面生成（已停用，可忽略）
│   ├── check-ui.mjs                 视觉截图 + 路由检查
│   └── debug-click.mjs              四个热点真实点击验证
├── src/
│   ├── content.config.ts
│   ├── components/
│   │   ├── CafeHome.astro           首页（核心）
│   │   ├── BlogIndex.astro          博客列表
│   │   ├── SimpleSection.astro      作品集/相册/关于共用
│   ├── layouts/
│   │   ├── BaseLayout.astro
│   │   └── SectionLayout.astro
│   ├── styles/
│   │   ├── global.css               内页 + 全局
│   │   └── home.css                 首页
│   ├── content/blog/
│   │   ├── zh/welcome.md
│   │   └── en/welcome.md
│   └── pages/
│       ├── index.astro / en/index.astro
│       ├── blog/index.astro / en/blog/index.astro
│       ├── blog/[...slug].astro / en/blog/[...slug].astro
│       ├── portfolio/index.astro / en/portfolio/index.astro
│       ├── gallery/index.astro / en/gallery/index.astro
│       └── about/index.astro / en/about/index.astro
└── dist/                            构建产物，12 个 HTML
```

构建产出 12 个页面：`/`、`/en/`、`/blog/`、`/en/blog/`、`/blog/welcome/`、`/en/blog/welcome/`、`/portfolio/`、`/en/portfolio/`、`/gallery/`、`/en/gallery/`、`/about/`、`/en/about/`。

---

## 五、核心源码（完整）

### 5.1 `src/components/CafeHome.astro` — 首页

四桌坐标是灵魂：`cx/cy/rx` 是桌面位置与热区大小，`labelX/labelY` 是浮字位置，`depth` 是常态透明度。viewBox 为 `0 0 1280 717`，`preserveAspectRatio="xMidYMid slice"`，热区与视频共用坐标系，随画面缩放裁切。

```astro
---
import '../styles/global.css';
import '../styles/home.css';

const { lang } = Astro.props as { lang: 'zh' | 'en' };
const prefix = lang === 'zh' ? '' : '/en';
const copy = {
  zh: {
    title: 'Cat Tale · 猫语小馆',
    description: '雨夜咖啡馆里的个人博客。四张桌子，四段故事。',
    skip: '跳到桌子入口',
    brandSub: '猫语小馆',
    navLabel: '语言与显示设置',
    motionOn: '暂停动态',
    motionOff: '播放动态',
    welcome: '欢迎做客，愿你在雨夜里找到一段故事。',
    welcomeEn: 'Welcome to Cat Tale. Make yourself at home.',
    enter: '点击入席',
    enterEn: 'CLICK TO TAKE A SEAT',
    tablesLabel: '选择一张桌子',
    categories: '日常记录',
    categoriesEn: 'NOTES & STORIES',
  },
  en: {
    title: 'Cat Tale · A quiet corner for stories',
    description: 'A personal blog inside a rainy-night café. Four tables, four stories.',
    skip: 'Skip to table links',
    brandSub: '猫语小馆',
    navLabel: 'Language and display settings',
    motionOn: 'Pause motion',
    motionOff: 'Play motion',
    welcome: 'Make yourself at home. A story is waiting in the rain.',
    welcomeEn: '欢迎做客，愿你在雨夜里找到一段故事。',
    enter: 'Take a seat',
    enterEn: '点击进入',
    tablesLabel: 'Choose a table',
    categories: 'NOTES & STORIES',
    categoriesEn: '日常记录',
  },
}[lang];
const tables = [
  { zh: '博客文章', en: 'Blog', href: `${prefix}/blog/`, cx: 586, cy: 516, rx: 34, labelX: 586, labelY: 504, depth: 0.88 },
  { zh: '作品集', en: 'Portfolio', href: `${prefix}/portfolio/`, cx: 646, cy: 512, rx: 30, labelX: 646, labelY: 500, depth: 0.66 },
  { zh: '相册', en: 'Gallery', href: `${prefix}/gallery/`, cx: 690, cy: 537, rx: 30, labelX: 690, labelY: 523, depth: 1 },
  { zh: '关于我', en: 'About', href: `${prefix}/about/`, cx: 752, cy: 508, rx: 28, labelX: 752, labelY: 496, depth: 0.42 },
];
---

<!doctype html>
<html lang={lang === 'zh' ? 'zh-CN' : 'en'}>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content={copy.description} />
    <meta name="theme-color" content="#081319" />
    <meta property="og:title" content={copy.title} />
    <meta property="og:description" content={copy.description} />
    <meta property="og:image" content="/media/cattale-cafe-poster.jpg" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>{copy.title}</title>
  </head>
  <body class="home-page">
    <main class="cafe-home" data-cafe-home>
      <a class="skip-link" href="#table-navigation">{copy.skip}</a>
      <div class="scene" aria-hidden="true">
        <img class="scene-poster" src="/media/cattale-cafe-poster.jpg" alt="" fetchpriority="high" />
        <video class="scene-video" data-scene-video autoplay muted loop playsinline preload="auto" poster="/media/cattale-cafe-poster.jpg">
          <source src="/media/cattale-cafe.mp4" type="video/mp4" />
          <source src="/media/cattale-cafe.webm" type="video/webm" />
        </video>
        <div class="scene-shade"></div>
      </div>

      <header class="home-header">
        <div class="home-brand" aria-label="Cat Tale 猫语小馆">
          <span class="home-brand-mark">CT</span>
          <span><strong>Cat Tale</strong><small>{copy.brandSub}</small></span>
        </div>
        <nav class="home-controls" aria-label={copy.navLabel}>
          <button class="motion-toggle" type="button" data-motion-toggle data-label-on={copy.motionOn} data-label-off={copy.motionOff}>
            <span class="motion-dot" aria-hidden="true"></span>
            <span class="motion-label">{copy.motionOn}</span>
          </button>
          <a class="home-language" href={lang === 'zh' ? '/en/' : '/'}>{lang === 'zh' ? 'EN' : '中文'}</a>
        </nav>
      </header>

      <h1 class="sr-only">Cat Tale · {copy.brandSub}</h1>
      <section class="welcome" data-welcome aria-label={copy.enter}>
        <p class="welcome-eyebrow">{copy.categories}</p>
        <button class="welcome-button" type="button" data-enter>
          <span class="welcome-zh">{copy.welcome}</span>
          <span class="welcome-en">{copy.welcomeEn}</span>
          <span class="welcome-action">{copy.enter}<small>{copy.enterEn}</small></span>
        </button>
      </section>

      <p class="scene-caption" data-scene-caption>{copy.categories}<span>{copy.categoriesEn}</span></p>

      <nav id="table-navigation" class="table-navigation" aria-label={copy.tablesLabel} data-table-navigation>
        <svg class="hotspot-svg" viewBox="0 0 1280 717" preserveAspectRatio="xMidYMid slice">
          <filter id="label-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="4" result="blur" />
            <feFlood flood-color="#e8b06a" flood-opacity="0.85" result="glowColor" />
            <feComposite in="glowColor" in2="blur" operator="in" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {tables.map((table, index) => (
            <a href={table.href} class="table-hotspot" style={`--order:${index};--depth:${table.depth}`} aria-label={`${table.zh} / ${table.en}`}>
              <ellipse class="hotspot-hit" cx={table.cx} cy={table.cy} rx={table.rx + 4} ry="9" />
              <ellipse class="hotspot-glow" cx={table.cx} cy={table.cy} rx={table.rx + 5} ry="12" />
              <g class="hotspot-label" transform={`translate(${table.labelX} ${table.labelY})`}>
                <text class="hotspot-zh" y="0">{table.zh}</text>
                <text class="hotspot-en" y="16">{table.en}</text>
              </g>
            </a>
          ))}
        </svg>
      </nav>
      <div class="home-vignette" aria-hidden="true"></div>
    </main>

    <script>
      const root = document.querySelector<HTMLElement>('[data-cafe-home]');
      if (root) {
        const video = root.querySelector<HTMLVideoElement>('[data-scene-video]');
        const enterButton = root.querySelector<HTMLButtonElement>('[data-enter]');
        const motionButton = root.querySelector<HTMLButtonElement>('[data-motion-toggle]');
        const motionLabel = motionButton?.querySelector<HTMLElement>('.motion-label');
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let entered = false;

        try {
          entered = sessionStorage.getItem('cattale-entered') === 'true';
        } catch {}

        const setEntered = (value: boolean) => {
          entered = value;
          root.classList.toggle('is-entered', value);
          enterButton?.setAttribute('tabindex', value ? '-1' : '0');
          if (value) {
            try { sessionStorage.setItem('cattale-entered', 'true'); } catch {}
          }
        };

        setEntered(entered);
        enterButton?.addEventListener('click', () => setEntered(true));
        root.addEventListener('click', (event) => {
          const target = event.target as HTMLElement;
          if (!entered && !target.closest('a,button')) setEntered(true);
        });

        let motionPaused = reducedMotion.matches;
        try {
          motionPaused = motionPaused || localStorage.getItem('cattale-motion') === 'off';
        } catch {}

        const syncMotion = () => {
          root.classList.toggle('motion-paused', motionPaused);
          if (motionButton) {
            motionButton.setAttribute('aria-pressed', String(motionPaused));
            const label = motionPaused ? motionButton.dataset.labelOff : motionButton.dataset.labelOn;
            motionButton.setAttribute('aria-label', label ?? '');
            if (motionLabel) motionLabel.textContent = label ?? '';
          }
          if (video) {
            if (motionPaused) video.pause();
            else video.play().catch(() => root?.classList.add('video-unavailable'));
          }
        };

        motionButton?.addEventListener('click', () => {
          motionPaused = !motionPaused;
          try { localStorage.setItem('cattale-motion', motionPaused ? 'off' : 'on'); } catch {}
          syncMotion();
        });

        video?.addEventListener('canplay', () => root.classList.add('video-ready'));
        video?.addEventListener('error', () => root.classList.add('video-unavailable'));
        document.addEventListener('visibilitychange', () => {
          if (!video || motionPaused) return;
          if (document.hidden) video.pause();
          else video.play().catch(() => {});
        });
        reducedMotion.addEventListener('change', (event) => {
          if (event.matches) { motionPaused = true; syncMotion(); }
        });
        syncMotion();
      }
    </script>
  </body>
</html>
```

### 5.2 `src/styles/home.css` — 首页样式

```css
.home-page { overflow: hidden; }
.cafe-home { position: relative; width: 100%; height: 100svh; min-height: 640px; overflow: hidden; isolation: isolate; background: #071219; }
.scene, .scene-poster, .scene-video, .scene-shade, .hotspot-svg, .home-vignette { position: absolute; inset: 0; width: 100%; height: 100%; }
.scene { z-index: -4; overflow: hidden; background: #071219; }
.scene-poster, .scene-video { object-fit: cover; object-position: center; }
.scene-poster { transition: opacity 1.2s ease; }
.scene-video { opacity: 0; transition: opacity 1.4s ease; }
.video-ready .scene-video { opacity: 1; }
.video-ready .scene-poster { opacity: 0; }
.motion-paused .scene-video, .video-unavailable .scene-video { opacity: 0; }
.motion-paused .scene-poster, .video-unavailable .scene-poster { opacity: 1; }
.scene-shade {
  background:
    linear-gradient(180deg, rgba(2,9,13,.52) 0%, transparent 24%, transparent 58%, rgba(2,8,12,.38) 100%),
    radial-gradient(circle at 50% 45%, transparent 25%, rgba(2,8,12,.28) 100%);
}

.home-header { position: absolute; z-index: 10; top: 0; right: 0; left: 0; display: flex; align-items: center; justify-content: space-between; padding: 28px 40px; }
.home-brand { display: flex; align-items: center; gap: 12px; text-shadow: 0 2px 12px #000; }
.home-brand-mark { width: 36px; height: 36px; background: rgba(5,15,19,.25); }
.home-brand strong { display: block; font: 19px var(--serif); letter-spacing: .05em; }
.home-brand small { display: block; margin-top: 4px; color: #c4c3b9; font-size: 10px; letter-spacing: .26em; }
.home-controls { display: flex; align-items: center; gap: 12px; }
.motion-toggle, .home-language { display: inline-flex; align-items: center; justify-content: center; min-height: 36px; padding: 0 14px; border: 1px solid rgba(255,255,255,.17); border-radius: 30px; color: #d5d8d4; background: rgba(4,13,18,.32); backdrop-filter: blur(8px); font-size: 10px; letter-spacing: .08em; cursor: pointer; }
.motion-toggle { gap: 8px; }
.motion-toggle:hover, .home-language:hover { color: var(--gold-bright); border-color: rgba(234,194,141,.6); }
.motion-dot { width: 5px; height: 5px; border-radius: 50%; background: #c9d6c1; box-shadow: 0 0 8px rgba(201,214,193,.5); }
.motion-paused .motion-dot { background: #8c9696; box-shadow: none; }
.home-language { min-width: 48px; }

.welcome { position: absolute; z-index: 5; top: 71%; left: 50%; width: min(720px, calc(100% - 48px)); text-align: center; transform: translate(-50%, -50%); transition: opacity .75s ease, transform .75s ease, visibility .75s; }
.welcome-eyebrow { margin: 0 0 20px; color: #d5ba94; font-size: 9px; letter-spacing: .38em; opacity: 0; animation: welcome-in 1.8s .25s ease forwards; }
.welcome-button { display: flex; flex-direction: column; align-items: center; width: 100%; padding: 30px 36px 26px; border: 0; color: var(--paper); background: radial-gradient(ellipse at center, rgba(4,13,17,.48), transparent 72%); text-shadow: 0 2px 20px #000; cursor: pointer; opacity: 0; animation: welcome-in 2.2s .55s ease forwards; }
.welcome-zh { font: 400 clamp(22px,2vw,30px)/1.7 var(--serif); letter-spacing: .04em; }
.welcome-en { margin-top: 9px; color: #c0c5c2; font: 13px/1.6 var(--serif); letter-spacing: .06em; }
.welcome-action { display: flex; flex-direction: column; gap: 7px; margin-top: 28px; color: var(--gold-bright); font-size: 12px; letter-spacing: .24em; }
.welcome-action::before { content: ''; width: 1px; height: 28px; margin: 0 auto 12px; background: linear-gradient(transparent, var(--gold)); }
.welcome-action small { color: #a7aaa5; font-size: 8px; letter-spacing: .25em; }
.welcome-button:hover .welcome-action { color: #fff0d8; }
.is-entered .welcome { visibility: hidden; opacity: 0; transform: translate(-50%, calc(-50% - 14px)); pointer-events: none; }
@keyframes welcome-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

.table-navigation { position: absolute; z-index: 4; inset: 0; visibility: hidden; opacity: 0; pointer-events: none; transition: opacity .6s ease, visibility .6s; }
.is-entered .table-navigation { visibility: visible; opacity: 1; }
.hotspot-svg { overflow: visible; }
.table-hotspot { pointer-events: none; cursor: pointer; outline: none; }
.is-entered .table-hotspot { pointer-events: auto; }
.hotspot-hit { fill: transparent; }
.hotspot-glow { fill: rgba(255,183,91,0); filter: blur(7px); transition: fill .35s ease; }
.hotspot-label { text-anchor: middle; transition: opacity .35s ease; }
.hotspot-label text { pointer-events: auto; cursor: pointer; }
.hotspot-zh { fill: #f2ecdf; font: 16px var(--serif); letter-spacing: .04em; transition: fill .35s ease; }
.hotspot-en { fill: #cfc8b8; font: 8.5px var(--sans); letter-spacing: 2.5px; transition: fill .35s ease; }

.table-hotspot { opacity: 0; transform: translateY(10px); transition: opacity .9s ease, transform .9s ease; transition-delay: calc(var(--order) * 170ms); }
.is-entered .table-hotspot { opacity: var(--depth); transform: translateY(0); }

/* 悬停 / 键盘聚焦：落点提到最亮，其余统一压暗 */
.is-entered .table-navigation:hover .table-hotspot,
.is-entered .table-navigation:focus-within .table-hotspot { opacity: .3; transition-delay: 0s; }
.is-entered .table-navigation .table-hotspot:hover,
.is-entered .table-navigation .table-hotspot:focus-visible { opacity: 1; }
.table-hotspot:hover .hotspot-glow, .table-hotspot:focus-visible .hotspot-glow { fill: rgba(255,183,91,.28); }
.table-hotspot:hover .hotspot-label, .table-hotspot:focus-visible .hotspot-label { filter: url(#label-glow); }
.table-hotspot:hover .hotspot-zh, .table-hotspot:focus-visible .hotspot-zh { fill: #fffaf0; }
.table-hotspot:hover .hotspot-en, .table-hotspot:focus-visible .hotspot-en { fill: #eadfca; }

.scene-caption { position: absolute; z-index: 3; bottom: 34px; left: 40px; margin: 0; color: #b9b5a9; font-size: 9px; letter-spacing: .26em; text-shadow: 0 2px 10px #000; opacity: 0; transition: opacity .8s .4s ease; }
.scene-caption span { margin-left: 14px; color: #7f8d8e; }
.is-entered .scene-caption { opacity: 1; }
.home-vignette { z-index: 2; pointer-events: none; box-shadow: inset 0 0 150px rgba(0,0,0,.25); }

@media (max-width: 1100px) {
  .cafe-home { min-height: 600px; }
  .home-header { padding: 22px 26px; }
  .welcome { top: 36%; }
  .scene-caption { left: 26px; }
}

@media (max-height: 720px) {
  .cafe-home { min-height: 560px; }
  .welcome { top: 38%; }
  .welcome-button { padding-top: 20px; }
  .welcome-action { margin-top: 18px; }
}

@media (prefers-reduced-motion: reduce) {
  .scene-video { display: none; }
  .welcome-eyebrow, .welcome-button { opacity: 1; animation: none; }
  .table-hotspot { transition: none; }
}
```

### 5.3 `src/styles/global.css` — 全局与内页样式

（内容较长，完整贴出）

```css
:root {
  color-scheme: dark;
  --ink: #081319;
  --ink-soft: #0d1c23;
  --paper: #f3eee6;
  --paper-soft: #c8c7c2;
  --muted: #94a1a5;
  --gold: #eac28d;
  --gold-bright: #ffdbab;
  --line: rgba(234, 194, 141, 0.2);
  --glass: rgba(7, 17, 22, 0.72);
  --serif: Georgia, 'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', STSong, serif;
  --sans: Inter, 'Noto Sans SC', 'Microsoft YaHei', system-ui, sans-serif;
  font-family: var(--sans);
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* { box-sizing: border-box; }
html { background: var(--ink); scroll-behavior: smooth; }
body { margin: 0; min-width: 320px; color: var(--paper); background: var(--ink); }
a { color: inherit; text-decoration: none; }
button { color: inherit; font: inherit; }
img, video, svg { display: block; max-width: 100%; }
::selection { color: var(--ink); background: var(--gold); }

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.skip-link {
  position: fixed;
  z-index: 100;
  top: 12px;
  left: 12px;
  padding: 10px 16px;
  color: var(--ink);
  background: var(--gold-bright);
  border-radius: 4px;
  transform: translateY(-150%);
}
.skip-link:focus { transform: translateY(0); }

.inner-page { position: relative; min-height: 100vh; background: #09151b; }
.inner-ambient {
  position: absolute;
  inset: 0 0 auto;
  height: 420px;
  pointer-events: none;
  background:
    linear-gradient(180deg, rgba(6, 15, 20, 0.1), #09151b 92%),
    linear-gradient(90deg, rgba(7, 18, 23, 0.9), rgba(7, 18, 23, 0.35)),
    url('/media/cattale-cafe-poster.jpg') center bottom / cover;
  opacity: 0.8;
}

.site-header {
  position: relative;
  z-index: 5;
  display: grid;
  grid-template-columns: minmax(210px, 1fr) auto minmax(210px, 1fr);
  align-items: center;
  width: min(1440px, calc(100% - 80px));
  height: 104px;
  margin: 0 auto;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}
.site-brand { display: inline-flex; align-items: center; gap: 13px; width: max-content; }
.brand-mark, .home-brand-mark {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid var(--line);
  border-radius: 50%;
  color: var(--gold);
  font: 14px var(--serif);
  letter-spacing: 0.06em;
}
.site-brand strong { display: block; font: 20px var(--serif); letter-spacing: 0.03em; }
.site-brand small { display: block; margin-top: 3px; color: var(--muted); font-size: 10px; letter-spacing: 0.18em; }
.site-nav { display: flex; align-items: center; gap: 34px; }
.site-nav a { position: relative; padding: 40px 0 38px; color: #c1c8c8; font-size: 13px; letter-spacing: 0.08em; }
.site-nav a::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: -1px;
  left: 0;
  height: 1px;
  background: var(--gold);
  transform: scaleX(0);
  transition: transform 180ms ease;
}
.site-nav a:hover, .site-nav a.active { color: var(--gold-bright); }
.site-nav a:hover::after, .site-nav a.active::after { transform: scaleX(1); }
.language-link { justify-self: end; padding: 8px 14px; border: 1px solid rgba(255,255,255,.18); border-radius: 30px; color: #d8dcda; font-size: 11px; letter-spacing: .12em; }
.language-link:hover { border-color: var(--gold); color: var(--gold-bright); }

.section-main { position: relative; z-index: 1; width: min(1120px, calc(100% - 96px)); margin: 0 auto; padding: 92px 0 110px; }
.section-hero { max-width: 720px; margin-bottom: 64px; }
.eyebrow { margin: 0 0 20px; color: var(--gold); font-size: 10px; letter-spacing: .32em; text-transform: uppercase; }
.section-hero h1 { margin: 0; font: 500 clamp(48px, 6vw, 78px)/1.1 var(--serif); letter-spacing: -.035em; }
.section-description { max-width: 600px; margin: 24px 0 0; color: #aeb8b9; font: 16px/1.9 var(--serif); }
.section-rule { display: flex; align-items: center; width: 100%; height: 1px; margin-top: 40px; background: rgba(255,255,255,.1); }
.section-rule span { width: 74px; height: 1px; background: var(--gold); }

.post-list { border-top: 1px solid var(--line); }
.post-card { display: grid; grid-template-columns: 140px 1fr auto; gap: 32px; align-items: start; padding: 34px 4px; border-bottom: 1px solid var(--line); transition: background 180ms ease, padding 180ms ease; }
.post-card:hover { padding-right: 18px; padding-left: 18px; background: rgba(234,194,141,.035); }
.post-date { padding-top: 5px; color: var(--muted); font-size: 11px; letter-spacing: .12em; }
.post-card h2 { margin: 0 0 10px; font: 500 25px/1.35 var(--serif); }
.post-card p { margin: 0; color: #9eaaac; font-size: 13px; line-height: 1.8; }
.post-tags { display: flex; gap: 8px; margin-top: 16px; }
.post-tags span { color: #b8a88e; font-size: 10px; letter-spacing: .08em; }
.post-arrow { padding-top: 5px; color: var(--gold); font-size: 20px; transition: transform 180ms ease; }
.post-card:hover .post-arrow { transform: translate(4px, -4px); }
.empty-note { padding: 56px 0; color: var(--muted); font: 18px/1.8 var(--serif); }

.portfolio-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.portfolio-card { position: relative; min-height: 330px; padding: 28px; overflow: hidden; border: 1px solid var(--line); border-radius: 3px; background: rgba(255,255,255,.018); }
.portfolio-card::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 75% 20%, rgba(234,194,141,.09), transparent 48%); }
.portfolio-number { position: relative; color: var(--gold); font: 12px var(--serif); }
.portfolio-card h2 { position: relative; margin: 120px 0 12px; font: 500 24px var(--serif); }
.portfolio-card p { position: relative; margin: 0; color: var(--muted); font-size: 12px; line-height: 1.8; }
.portfolio-status { position: absolute; right: 26px; bottom: 25px; left: 26px; padding-top: 14px; border-top: 1px solid var(--line); color: #a9a297; font-size: 10px; letter-spacing: .12em; }

.gallery-feature { display: grid; grid-template-columns: 1.65fr 1fr; min-height: 440px; border: 1px solid var(--line); background: rgba(255,255,255,.015); }
.gallery-feature img { width: 100%; height: 100%; object-fit: cover; }
.gallery-copy { display: flex; flex-direction: column; justify-content: flex-end; padding: 38px; }
.gallery-copy .eyebrow { margin-bottom: auto; }
.gallery-copy h2 { margin: 0 0 14px; font: 500 27px var(--serif); }
.gallery-copy p { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.9; }
.gallery-note { margin: 24px 0 0; color: #9b9992; font-size: 12px; line-height: 1.8; }

.about-grid { display: grid; grid-template-columns: 1.4fr .8fr; gap: 80px; }
.about-prose { color: #c0c7c6; font: 17px/2.05 var(--serif); }
.about-prose p { margin: 0 0 24px; }
.about-prose h2 { margin: 48px 0 18px; color: var(--paper); font: 500 27px var(--serif); }
.about-aside { align-self: start; padding: 28px; border: 1px solid var(--line); background: rgba(255,255,255,.018); }
.about-aside h2 { margin: 0 0 22px; color: var(--gold); font: 12px var(--sans); letter-spacing: .15em; }
.about-aside dl { margin: 0; }
.about-aside dt { margin-top: 20px; color: var(--muted); font-size: 10px; letter-spacing: .12em; }
.about-aside dd { margin: 7px 0 0; color: #d3d6d1; font-size: 13px; line-height: 1.7; }

.article-wrap { max-width: 780px; }
.article-header { margin-bottom: 50px; }
.article-header h1 { margin: 16px 0 22px; font: 500 clamp(38px,5vw,58px)/1.25 var(--serif); }
.article-meta { color: var(--muted); font-size: 11px; letter-spacing: .1em; }
.article-description { color: #acb6b7; font: 17px/1.9 var(--serif); }
.article-content { color: #c8cecc; font: 17px/2.05 var(--serif); }
.article-content h2 { margin: 54px 0 18px; color: var(--paper); font: 500 28px var(--serif); }
.article-content p { margin: 0 0 24px; }
.article-content a { color: var(--gold); text-decoration: underline; text-underline-offset: 4px; }
.article-content blockquote { margin: 32px 0; padding: 4px 0 4px 24px; border-left: 1px solid var(--gold); color: #aeb4b2; }
.article-content code { padding: 2px 6px; border-radius: 3px; background: rgba(255,255,255,.07); font: .85em ui-monospace, monospace; }
.article-content pre { padding: 24px; overflow: auto; border: 1px solid var(--line); background: #071116; }
.article-content pre code { padding: 0; }
.article-back { display: inline-block; margin-top: 56px; padding-top: 18px; border-top: 1px solid var(--line); color: var(--gold); font-size: 12px; }

.site-footer { position: relative; z-index: 1; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 24px; width: min(1440px, calc(100% - 80px)); margin: 0 auto; padding: 32px 0 38px; border-top: 1px solid rgba(255,255,255,.1); color: var(--muted); font-size: 11px; }
.site-footer a { color: #c5b99f; }
.site-footer p { margin: 0; font-family: var(--serif); }
.site-footer small { justify-self: end; letter-spacing: .1em; }

:focus-visible { outline: 2px solid var(--gold-bright); outline-offset: 5px; }

@media (max-width: 900px) {
  .site-header { grid-template-columns: 1fr auto; width: calc(100% - 40px); height: auto; min-height: 90px; }
  .site-nav { grid-column: 1 / -1; grid-row: 2; gap: 20px; overflow-x: auto; }
  .site-nav a { padding: 18px 0; white-space: nowrap; }
  .section-main { width: calc(100% - 48px); padding-top: 60px; }
  .portfolio-grid, .about-grid, .gallery-feature { grid-template-columns: 1fr; }
  .portfolio-card { min-height: 260px; }
  .portfolio-card h2 { margin-top: 70px; }
  .gallery-feature img { max-height: 360px; }
  .about-grid { gap: 30px; }
  .post-card { grid-template-columns: 100px 1fr auto; gap: 16px; }
  .site-footer { width: calc(100% - 40px); grid-template-columns: 1fr auto; }
  .site-footer p { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
```

### 5.4 布局与内容组件

`src/layouts/BaseLayout.astro`：
```astro
---
import '../styles/global.css';

interface Props {
  title: string;
  description: string;
  lang?: 'zh' | 'en';
  pageClass?: string;
}

const {
  title,
  description,
  lang = 'zh',
  pageClass = '',
} = Astro.props;
---

<!doctype html>
<html lang={lang === 'zh' ? 'zh-CN' : 'en'}>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content={description} />
    <meta name="theme-color" content="#081319" />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:image" content="/media/cattale-cafe-poster.jpg" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>{title}</title>
  </head>
  <body class={pageClass}>
    <slot />
  </body>
</html>
```

`src/layouts/SectionLayout.astro`（内页统一页眉/导航/页脚）：
```astro
---
import BaseLayout from './BaseLayout.astro';

interface Props {
  lang: 'zh' | 'en';
  title: string;
  eyebrow: string;
  description: string;
  active: 'blog' | 'portfolio' | 'gallery' | 'about';
  switchPath: string;
}

const { lang, title, eyebrow, description, active, switchPath } = Astro.props;
const home = lang === 'zh' ? '/' : '/en/';
const prefix = lang === 'zh' ? '' : '/en';
const labels = {
  zh: {
    skip: '跳到正文', home: '回到咖啡馆', blog: '博客文章', portfolio: '作品集',
    gallery: '相册', about: '关于我', language: 'English', languageLabel: '切换为英文',
    back: '返回 Cat Tale', footer: '愿每一段记录，都有自己的微光。',
  },
  en: {
    skip: 'Skip to content', home: 'Back to the café', blog: 'Blog', portfolio: 'Portfolio',
    gallery: 'Gallery', about: 'About', language: '中文', languageLabel: 'Switch to Chinese',
    back: 'Back to Cat Tale', footer: 'May every story keep a little light of its own.',
  },
}[lang];
const nav = [
  { id: 'blog', href: `${prefix}/blog/`, label: labels.blog },
  { id: 'portfolio', href: `${prefix}/portfolio/`, label: labels.portfolio },
  { id: 'gallery', href: `${prefix}/gallery/`, label: labels.gallery },
  { id: 'about', href: `${prefix}/about/`, label: labels.about },
];
---

<BaseLayout title={`${title} · Cat Tale`} description={description} lang={lang} pageClass="inner-page">
  <a class="skip-link" href="#main-content">{labels.skip}</a>
  <div class="inner-ambient" aria-hidden="true"></div>
  <header class="site-header">
    <a class="site-brand" href={home} aria-label={labels.home}>
      <span class="brand-mark">CT</span>
      <span><strong>Cat Tale</strong><small>{lang === 'zh' ? '猫语小馆' : 'A quiet corner for stories'}</small></span>
    </a>
    <nav class="site-nav" aria-label={lang === 'zh' ? '主导航' : 'Main navigation'}>
      {nav.map((item) => (
        <a href={item.href} class:list={[{ active: active === item.id }]} aria-current={active === item.id ? 'page' : undefined}>
          {item.label}
        </a>
      ))}
    </nav>
    <a class="language-link" href={switchPath} aria-label={labels.languageLabel}>{labels.language}</a>
  </header>

  <main id="main-content" class="section-main">
    <header class="section-hero">
      <p class="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p class="section-description">{description}</p>
      <div class="section-rule" aria-hidden="true"><span></span></div>
    </header>
    <slot />
  </main>

  <footer class="site-footer">
    <a href={home}><span aria-hidden="true">←</span> {labels.back}</a>
    <p>{labels.footer}</p>
    <small>© 2026 Cat Tale</small>
  </footer>
</BaseLayout>
```

`src/components/BlogIndex.astro`：从 `src/content/blog` 取 `id` 以 `zh/` 或 `en/` 开头且 `draft: false` 的文章，按日期倒序渲染卡片；空列表给出提示文案。

`src/components/SimpleSection.astro`：按 `kind` 渲染作品集（3 张占位卡）、相册（一张封面图 + 说明）、关于我（正文 + 名片侧栏）。

### 5.5 内容集合与文章

`src/content.config.ts`：
```ts
import { glob } from 'astro/loaders';
import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
```

写新文章的方式：在 `src/content/blog/zh/` 或 `src/content/blog/en/` 新建 `.md`，front matter 用上面的 schema。文件名会成为 URL slug。中英文同 slug 会互为语言版本（文章页 `switchPath` 按 slug 拼接）。

`src/content/blog/zh/welcome.md` 与 `src/content/blog/en/welcome.md` 是唯一的示例文章（内容略，见文件；中文标题「欢迎来到 Cat Tale」，英文「Welcome to Cat Tale」）。

### 5.6 页面路由（都很薄）

- `src/pages/index.astro` → `<CafeHome lang="zh" />`
- `src/pages/en/index.astro` → `<CafeHome lang="en" />`
- `src/pages/blog/index.astro` → `<BlogIndex lang="zh" />`；en 版传 `lang="en"`
- `src/pages/blog/[...slug].astro`、`src/pages/en/blog/[...slug].astro` → `getStaticPaths()` 按语言过滤文章，渲染 `SectionLayout` + `Content`，底部返回列表链接
- `src/pages/{portfolio,gallery,about}/index.astro` 与 en 版 → `<SimpleSection kind="..." lang="..." />`

### 5.7 脚本

`scripts/prepare-video.mjs`（**在用**）：把原始 30 秒视频的 2–12 秒做成 9 秒无缝循环（截取 1–9 秒主体 + 9–10 秒尾帧与 0–1 秒头帧用 blend 交叉淡化），保留 2912x1632 原分辨率，H.264 CRF 19 / maxrate 6M，MP4 优先于 WebM（WebM CRF 28 作为备选），并抽高质量封面。
运行：`node scripts/prepare-video.mjs "D:/桌面/3470540601_extracted/wallpaper.mp4"`

`scripts/prepare-poster.mjs`（已停用）：曾用 sharp 把封面里的 Moonlight 替换成 Cat Tale，用户否决后不再使用，输出文件已删除，脚本残留可忽略。

`scripts/check-ui.mjs`：Playwright + Edge，启动前需先跑 dev server。截 welcome / tables / hover / 1280 宽度 / 各内页图，输出每个路由的 status 和 title，以及 JS 错误列表。

`scripts/debug-click.mjs`：用真实鼠标点击四个 `.hotspot-hit` 和第四个文字标签，验证 URL 跳转正确。

### 5.8 部署配置

`.github/workflows/deploy.yml`：push 到 main 时 `npm ci --ignore-scripts` → `npm run build` → 上传 `dist` → GitHub Pages 部署。Node 22。**尚未使用**（未建仓库）。

---

## 六、视频资产状态

| 文件 | 体积 | 说明 |
|---|---|---|
| `public/media/cattale-cafe.mp4` | 5.0 MB | 9 秒循环，2912x1632，CRF 19，主播放源 |
| `public/media/cattale-cafe.webm` | 11 MB | VP9 CRF 28，备选源 |
| `public/media/cattale-cafe-poster.jpg` | 972 KB | 首帧封面，视频加载失败 / 减少动态时显示 |

原始视频 61 MB 未被修改。若需重新生成，运行 5.7 的命令（约 40 秒）。

---

## 七、如何运行与验证

```bash
cd "D:/2workbuuddy/2026-12-12-21-03-41"
npm install                                   # 或已有 node_modules
npm run dev -- --port 4321                    # 本地预览 http://127.0.0.1:4321/
npm run build                                 # 构建到 dist/，应生成 12 个页面
node scripts/check-ui.mjs                     # 视觉截图 + 路由检查（需 dev server 在跑）
node scripts/debug-click.mjs                  # 四个热点真实点击验证
```

注意：`check-ui.mjs` 里 Edge 路径写死为 `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`，换机器需改。预览服务是后台任务，会话结束可能被取消，重跑脚本前先确认 `curl -I http://127.0.0.1:4321/` 通。

---

## 八、踩坑记录（重要，避免重犯）

1. **ffmpeg-static 不兼容本机**：下载的 exe 架构不对（ARM64 on x64）。必须用 `@ffmpeg-installer/ffmpeg`。
2. **清晰度问题根因**：早期脚本把 2912x1632 降到 1600 宽 + CRF 26，且把 CRF 34 的 WebM 排在第一 source，Chrome 优先播最糊的版本。已修：保留原分辨率、CRF 19、MP4 排首位。
3. **误删 `.hotspot-svg` 定位**：删除招牌遮罩样式时把 `.hotspot-svg` 的 `position:absolute; inset:0` 一起删了，画面看着正常但热区无法点击。定位规则在 `home.css` 第 3 行的共享选择器里，不能删。
4. **点击不跳转根因**：早期热区 `rx+20 / ry30` 过大互相重叠，且文字 `pointer-events:none` 导致点字无反应。已修：热区收紧为 `rx+4 / ry9`，文字改 `pointer-events:auto`。
5. **Playwright 悬停/点击定位**：要落在 `.hotspot-hit` 椭圆上；`<a>` 包围盒中心有空隙会点空。用 `getBoundingClientRect()` 取 hit 椭圆中心再 `page.mouse.move/click`。
6. **内页背景露出 Moonlight**：曾用 `background-position: center 58%` 让招牌露出来，改为 `center bottom` 后消失。
7. **用户否决招牌替换**：用 SVG 遮罩把 Moonlight 换成 Cat Tale 被认为生硬，已全部撤回。不要在画面里替换招牌文字。

---

## 九、当前状态与待办任务

### 已完成
- 项目骨架、12 个静态页面、中英双语
- 视频循环与高画质导出
- 首页欢迎语流程、四桌浮字导引、纵深透明度、悬停暖光晕
- 四板块内容页与示例文章
- 点击跳转 bug 修复（真实点击测试全通过：4 个热点 + 文字，期望路由全部匹配）
- 恢复原版 Moonlight 招牌

### 待办（接手后优先做）

- **任务 #5 桌面导引最终视觉验收**：用户 12:48 中断操作并取消了预览服务。坐标改为最终版（586/516、646/512、690/537、752/508）后**尚未截图复核**。重启 dev server 后跑 `node scripts/check-ui.mjs`，检查四组字是否落在桌面上、层次是否自然、悬停光晕是否正常、字与字是否重叠。
- **任务 #6 最终构建与全路由验证**：坐标定稿后重跑 `npm run build`，确认 12 页生成、路由和点击都正常。

### 需要用户决定后再做
- 部署到 GitHub Pages（workflow 已备好，需用户确认后推送仓库）
- 手机端 2×2 入口适配（第一期用户明确不做）
- 内容填充：文章、作品、照片目前都是示例占位

---

## 十、交接检查清单（接手 AI 请先确认）

1. 读完本文件和「已定稿决策」表，不要擅自改品牌、招牌、板块对应关系。
2. 运行 `npm run dev -- --port 4321`，打开首页看现状。
3. 跑 `node scripts/check-ui.mjs` 和 `node scripts/debug-click.mjs` 确认现状无回归。
4. 若用户说"继续"，从待办任务 #5、#6 开始。
5. 任何对外动作（推送仓库、发布链接）必须先征得用户确认。
