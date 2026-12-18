# 字里世界 · TYPE ATLAS

世界平面设计史互动展馆（排字台版 v1.12）：3D 地球首页、8 章主片、48 座城市档案、16 支城市短片、苏黎世排字台与可离线运行的单文件展馆。

- **在线展馆**：<https://design.vocabfan.online/>
- **60 秒宣传片**：<https://design.vocabfan.online/promo>
- **技术说明**：[Development/Technology.md](./Development/Technology.md)

> 本仓库是**源码仓库**：`node_modules/`、`dist/`、`output/`、`交付/` 与离线单文件、视频母版、交付压缩包不纳入 Git（见 `.gitignore`）；线上版本由构建产物部署到 Cloudflare Pages。

[![点击进入字里世界在线展馆](https://cdn.jsdelivr.net/gh/yangfanwudi/type-atlas@be1a86136ea8ae4bf644521553b0f62182479646/docs/media/hero.gif)](https://design.vocabfan.online/)

## 预览

| 自由探索 · 48 城地球 | 苏黎世排字台 · 可拖拽编辑 |
| :---: | :---: |
| ![地球首页与城市预览](https://cdn.jsdelivr.net/gh/yangfanwudi/type-atlas@be1a86136ea8ae4bf644521553b0f62182479646/docs/media/explore.jpg) | ![苏黎世排字台](https://cdn.jsdelivr.net/gh/yangfanwudi/type-atlas@be1a86136ea8ae4bf644521553b0f62182479646/docs/media/press-lab.png) |
| **16 城短片集** | **印刷工坊 · 包豪斯演绎** |
| ![16 城短片集](https://cdn.jsdelivr.net/gh/yangfanwudi/type-atlas@be1a86136ea8ae4bf644521553b0f62182479646/docs/media/city-shorts.jpg) | ![musica viva 排印](https://cdn.jsdelivr.net/gh/yangfanwudi/type-atlas@be1a86136ea8ae4bf644521553b0f62182479646/docs/media/workshop.jpg) |

## 本地开发

使用 Node 22.12+ 或 24。

```sh
npm ci
npm run dev
npm run build
npm run preview
```

- `npm run dev`：Vite 开发服务（`127.0.0.1`）
- `npm run build`：类型检查并构建到 `dist/`
- `npm run preview`：预览构建结果
- 离线打包：`node tools/offline.mjs` 会在本地生成 `dist/offline.html`（约 95MB，不随仓库提交）

## 设计与数据

- `src/collection.ts` 与 `routes.json` 共同维护 48 座城市。前 8 座为主片，后 16 座有短片，其余 24 座为延展阅读；`src/Workshop.tsx` 将城市分为八组，每组六站。
- `src/prints.js` 从 `public/` 下的图版取出独立图像。`classic.png`、`modern.png` 提供初始 13 幅作品；`proofs/` 下有 35 城新增演绎、东京备用姿态与 8 幅工坊场景。插图和布景由 OpenAI 内置图像生成工具生成，均为教学演绎；原始提示词见配套资料。
- `src/story.json`、`cues.json` 与 `shorts.json` 记录主片章节、字幕和短片讲稿。主片通过音频时钟驱动镜头，短片通过单调时钟驱动；程序按绝对时间绘制，允许倒拖、跳转和暂停。`public/voice/guide.m4a` 随源码提供。
- 地图采用 Natural Earth 的 world-atlas 地理数据，通过 three-globe 示例贴图提供地形及灯光输入，授权信息见 [Development/图版来源.md](./Development/图版来源.md)。
- 风格研究参考 [Lemo-Opuscar by Lemomo (LemoLab)](https://github.com/lemomo-ai/lemo-opuscar)。本作独立实现镜头与交互；参考目录仅链接外部样片。

## 验收与导出

界面验收：`python -X utf8 tools/atlas-test.py`；编辑器验收：`python -X utf8 tools/press-test.py full`；视频验收：`python -X utf8 tools/check-shorts.py`。

重新导出需要 Windows、Chrome、Python 3.10、numpy、PyAV、Pillow 和 Python Playwright，并保留数 GB 可用空间；视频压制在临时目录缓存帧，完成后自动回收。完整管线、配音处理与历史版本记录见 [Development/Technology.md](./Development/Technology.md) 与 [Development/log.md](./Development/log.md)。

## 部署

线上由 Cloudflare Pages 项目 `design-vocabfan` 托管，自定义域 `design.vocabfan.online`。部署副本（含 `promo.html`、`og-cover.jpg`、`card-640.webp` 等网页补充文件）位于本地 `websites/design-site`，部署命令见该目录 README。

## 目录结构

```text
├── src/            # React 19 + Three.js 应用源码、数据与样式
├── public/         # 图版、地球贴图、旁白与短片音轨、氛围插画
├── tools/          # 验收、离线打包、配音与视频导出脚本
├── Development/    # 技术说明、开发日志、验收数据与图版来源
├── docs/media/     # README 预览 GIF 与真机截图
├── index.html      # Vite 入口
└── package.json    # type-atlas · React / Vite / Three.js
```

## 声明

- **代码**基于 [MIT License](./LICENSE) 开源。
- **第三方图版、字体、数据与参考**：图版来源与权利标注见 [Development/图版来源.md](./Development/图版来源.md)；地图数据来自 Natural Earth / world-atlas；字体按其各自开源协议分发；AI 生成插画与演绎图仅作教学示意。作品原件、数字图像与用户另行导入素材的权利需分别判断。
- 城市档案中的机构链接与检索线索仅作学习参考，未开展学生访谈，也不代表相关机构认可。
