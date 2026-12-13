# 项目长期记忆 · Cat Tale

- 品牌：Cat Tale / 猫语小馆（用户已定稿，勿再改）。
- 四板块（已定稿）：博客文章 Blog / 作品集 Portfolio / 相册 Gallery / 关于我 About。
- 技术栈：Astro 7 + 原生 CSS/TS；视频背景循环；保留原版 Moonlight 招牌（不替换）；四桌浮字导引（纵深透明度 + 悬停暖光晕）；中英双语 / 与 /en/ 路由。
- 四桌坐标（viewBox 1280x717）定稿：博客文章(586,516)/作品集(646,512)/相册(690,537)/关于我(752,508)，字贴在桌面上方。点击热区须互不重叠且文字本身可点（.hotspot-label text pointer-events:auto）。
- 视频管线：`scripts/prepare-video.mjs` 负责从原视频生成循环片段（用 @ffmpeg-installer/ffmpeg，不要用 ffmpeg-static，本机不兼容）。
- 已知取舍：只做电脑版（手机 2×2 入口待做）；GitHub Pages 国内速度用户接受；未买域名、全程免费。
- 下一步候选：部署到 GitHub Pages（workflow 已备好，需用户确认后推仓库）；写文章充实内容；手机端适配。
