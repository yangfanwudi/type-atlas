\# 技术细节文档



> 用途：记录对接时需要的技术内容（如后端返回规则等）。每次开发后须同步更新。



## v1.12 地球首页联动、城市探索与一分钟产品宣传片 · 2026-12-15

### 1. 首页与探索交互架构

- **首页三方联动（`src/main.tsx`、`src/Planet.tsx`）**：首页悬停或聚焦右侧「故事目录」8 章、三维地球坐标点或底部「城市年表」刻度时，同步触发地球平滑转向（`aim` 仅旋转视角、不强制拉近）、坐标脉冲光环（`ringsData`）、目录摘要牌（`.seriesNote`）以及底部年表琥珀色竖针高亮（`.date.lit`）。首页默认开放全部 8 章主片坐标点及区域代表点，确保章节与球面一一对应。
- **探索侧栏、选城预览与快速查找（`src/Atlas.tsx`）**：
  - `Browse` 提供缩略图（优先展示 12 城开放馆藏图版，其余绘制微缩演绎海报）、关键字琥珀色高亮（`<Mark>`）、无重音大小写折叠与完整城市名优先排序（`matching`，兼容 `E-20261215-04`）、五维分类胶囊（`全部 / 主片 / 短片 / 延伸 / 收藏` 实时计数）及随机漫游。
  - `CityPreview` 在点选列表行或地球坐标时滑出右侧预览卡，展示地理坐标、馆藏/演绎图版、媒介与旁白标识、阅读顺序提示（`c.lesson`），并提供「进入档案」「本章 / 短片」「试排」（通过 `Exhibit` 的 `startLab` 属性直达 `Press` 排字台）及按当前筛选结果循环步进（`← / →` 或「上一座 / 下一座」）。预览打开时地球通过纯 CSS `transform` 平移居中（`.explore.peeking`），不触发 `ResizeObserver` 或重建 WebGL 帧缓冲。
  - `QuickFind` 绑定全局 `/` 键与顶部搜索栏：未输入时展示主片 8 章快速跳转及 48 城网格索引入口；输入时即时检索 48 城，支持 `↑↓` 选择、`Enter` 地球定位预览、`Shift+Enter` 直达档案。
- **收藏持久化键值**：使用 `localStorage['type-saved']` 存储已收藏城市编号数组（`number[]`，范围 `1..48`）。解析时执行类型与区间过滤，损坏数据自动回退为空数组。

### 2. 一分钟实机宣传片管线（`tools/promo.py`）

- 成片输出至 `交付/宣传片/字里世界-一分钟产品宣传片.mp4`（`1920 × 1080`，`30 fps`，精确 `1800` 帧 / `60.00 s`），同目录附净旁白 `字里世界-宣传片净旁白.wav`（`48 kHz`、16-bit 单声道）与时间轴字幕 `字里世界-一分钟产品宣传片.srt`。分镜缩略图与校验摘要保存在 `output/playwright/promo/`。
- 旁白从现有主片分段录音（去除 1.5 秒公共引导音）与上海短片净旁白原速截取 10 句合成，不改变语速或音高，句间保留 `>= 0.75 s` 自然停顿，并通过 1 kHz 频谱检测确保零残留提示音。
- 画面基于 Playwright 确定性时钟（`page.clock`）与确定性虚拟音频时钟在离线版 HTML 上以 `1.25×` 超采样（`2400 × 1350`）逐帧驱动硬件 WebGL2 地球、快速查找、选城预览收藏、上海《良友》短片播放、印刷工坊、苏黎世排字台十二列网格拖拽吸附及 48 城索引墙，显式转换为 `BT.601` 有限色值范围（规避 `E-20261215-06`）后封装 H.264 + AAC（`+faststart`），并自动校验帧数、时长与音频波形相关系数（`> 0.995`）。

### 3. 本轮参考与验证命令

- 设计与交互参考：[Lemo-Opuscar（Lemomo / LemoLab）](https://lemomo-ai.github.io/lemo-opuscar/zh/)（点线章节目录、底部标尺竖针、`/` 快速查找面板、分类计数筛选及代码驱动成片编排）、[react-globe.gl](https://github.com/vasturiano/react-globe.gl)（球面坐标投影与脉冲环）、[OpenScreen](https://github.com/siddharthvaddem/openscreen) 与 [Recordly](https://github.com/webadderallorg/Recordly)（光标平滑跟随、点击波纹与无损局部推进镜头）。
- 构建、界面复测与宣传片重制顺序：
  ```powershell
  node tools/check-studies.mjs
  npm run build
  node tools/offline.mjs
  python -X utf8 tools/atlas-test.py
  python -X utf8 tools/press-test.py full
  python -X utf8 tools/promo.py
  python -X utf8 tools/package-press.py
  ```

## v1.11 全部城市旁白 · 2026-12-15

独立有声版在 `交付/精修版/城市配音/`，剪辑底片在 `交付/精修版/城市短片/`。上海使用上一版录音和画面，其余 15 城使用项目根目录下 `交付/剩余15城-声墨一次导入.wav` 和同名 SRT。该整轨只有开头 1.5 秒是提示音及静音，三句一组，原始间隔可直接沿用。未改变语速或音高。

网页与视频共用 `src/reading.js`、`src/prints.js` 和 `src/shortfilm.js`。图版登记见 [来源表](图版来源.md)。清州用《直指》下卷展陈照片，加尔各答用 1781 年 3 月 10 日头版，威尼斯用 1501 年维吉尔袖珍本内页。上海仍用 1926 年《良友》创刊号。文字重排、构图动画和演绎图仅作教学示意。

如需在原工作区重做，先确认同名 SRT、16 支底片和上海净旁白均在原位。运行 `python -X utf8 tools/batch-voice.py "交付/剩余15城-声墨一次导入.wav"` 后重新构建网页并生成离线 HTML。`tools/short-show.py` 制作连播版，保留 18 秒分段与 0.8 秒转场。`tools/package-voices.py` 核对声画、字幕、原速波形和网页内嵌音轨，生成配音包与 [配音验收记录](配音验收.json)。网页包在排字台验收通过后用 `tools/package-press.py` 更新。

## v1.10 上海配音与刊头 · 2026-12-15

独立成片见 [上海配音版](../交付/精修版/城市配音/02-上海-配音版.mp4)。单独的「城市短片」目录和短片压缩包存放无声底片。

- `src/prints.js` 以 `public/archive/sh1.jpg` 为原封面来源。课堂演绎另行组合原刊头与插画。城市分镜与成片共用画面。
- `tools/short-voice.py` 接收一组同名 WAV 和 SRT，也可以分别指定两个路径。脚本按三句台词寻找对应城市，适用于 48 kHz、16 位、单声道、提示音前缀 1.5 秒的声墨整轨。先检验字幕偏移与提示音，再按原速移除一次前缀并补足 18 秒。检测不匹配时停止。脚本保存独立配音版并校验视频流与音轨。
- `public/voice/shorts.m4a` 是网页 288 秒的短片合集音轨。按城市顺序插入已经交付的净旁白，未配音的时间段保持静音。上海在第 18 至 36 秒。更新合集时须保留「城市配音/旁白」中已有的 WAV。脚本同步生成 `src/voiced.json`，更新后重新构建网页和离线 HTML。
- 单独重渲上海画面时，影片构建后设置 `$env:ATLAS_SHORT_NUMBER='2'`，再运行短片渲染命令。重新导出全集前清除此环境变量。短片配音最后合成。

## v1.9 城市短片 · 2026-12-15

入口与历史版本见 [成品导航](README.md)。本轮更新 16 支短片和离线网页，保留 v1.8 的城市试排。主片、旁白和短片字幕的时间点保持不变。

### 短片片尾和交付

`src/shortfilm.js` 同时驱动播放器、城市分镜和视频输出。11.8 至 13.6 秒从原理演示柔和过渡到完整海报。海报宽度从 654 增至 684，15.2 秒停止推进。网页连播从 17.2 秒开始叠入下一城，独立视频保持到 18 秒。最后一句字幕保留原时间点和淡出效果。

先构建下方的离线网页，再在项目根目录执行短片流程。需要 Python、PyAV、NumPy、Playwright、Pillow 和 Chrome。以下命令在临时交付目录生成 16 支无声短片，检查通过后再发布。已有同名旧片保存在 `output/earlier/short-v18/城市短片/`，发布脚本遇到带音轨的旧片会停止。

```powershell
node node_modules/vite/bin/vite.js build --config tools/movie.config.js
$env:ATLAS_SHORT_OUTPUT = Join-Path (Get-Location).Path 'output/short-v19/城市短片'
python -X utf8 tools/premiere.py short
python -X utf8 tools/check-shorts.py --staged
python -X utf8 tools/package-shorts.py
```

发布后可运行 `python -X utf8 tools/check-shorts.py` 对照正式 MP4、SRT 和浏览器画面。验收会解码每帧并检查帧时间、字幕文本、音轨、画面停留和片尾图像差异。见 [短片验收](短片验收.json)。

### 工程和交付

项目根目录是 `D:\作业\第二十二次`。前端为 React、TypeScript、Vite。地球用 Globe.gl 和 Three.js，镜头由 GSAP 控制。画布和图版均在本地浏览器运行，不需要后端。建议 Node 22.12+ 或 24。

| 位置 | 维护内容 |
| --- | --- |
| `src/main.tsx`、`Planet.tsx`、`Workshop.tsx` | 地球、检索、时间轴和八间工坊 |
| `src/collection.ts`、`routes.json` | 48 个城市编号和资料。1–8 为主片，9–24 为短片，25–48 为延展阅读 |
| `src/Exhibit.tsx`、`Gallery.tsx` | 档案与分镜入口。城市页进入 Press，返回时保留播放器的进度 |
| `src/Press.tsx`、`press.css` | 图层选择和拖放、旋转缩放、吸附、撤销重做、预览、PNG 导出、手机抽屉 |
| `src/studies.ts` | 按城市编号配置练习、教学提示和对应的图版键。48 城各四套起稿，部分共用构图方法，均可从空白纸开始 |
| `src/paper.ts` | 负责图形绘制、字体与图像加载、点击检测。800 × 1000 逻辑坐标映射到 1600 × 2000 输出。网格、选择框和控制手柄独立于导出画面 |
| `src/works.json`、`public/archive/` | 21 张图版及其出处。本课图版同时校验城市编号和指定图版键。全馆浏览需主动切换 |
| `src/Player.tsx`、`clock.ts`、`public/voice/guide.m4a` | 240 秒主片使用中文旁白时钟。16 支短片按各 18 秒独立计时，保留无声 |
| `tools/offline.mjs` | 把字体、贴图、插图、馆藏图和旁白内联至单文件展馆 |

### 构建和复测

在项目根目录运行以下命令。新解压的源码先执行 `npm ci`，已有完整依赖时可直接构建。

```powershell
node tools/check-studies.mjs
npm run build
node tools/offline.mjs
python -X utf8 tools/press-test.py full proofs
```

按上表顺序执行。Vite 构建会刷新 dist，所以最后再生成离线文件。网页位于 `交付/排字台版/字里世界-双击离线展馆.html` 和 `dist/offline.html`。开发预览用 `npm run dev`，生产预览用 `npm start`。自动化复测需要 Python、Playwright、Pillow 和 Chrome。

### 验收与归档

`check-studies.mjs` 遍历 192 个内置起稿，核对图层有效性、图版归属和每城四个版式的差异。离线验收按搜索结果进入不同城市，检查 48 个唯一编号、图版范围、草稿、交互和 PNG。可选参数 `proofs` 在 `output/playwright/press/` 生成四张缩略图对照页。项目根目录执行 `python -X utf8 tools/package-press.py`，核对网页摘要后再生成源码包和交付包。

12 个城市的本课图版从 21 张开放图版中逐件指定。巴黎示例展示谢雷 1893 年的《溜冰场》，城市档案仍记载 1889 年的《红磨坊舞会》。其余 36 城的起稿采用可编辑的文字和图形，资料入口取自城市档案。香港练习使用教学示意图形。用户仍可主动浏览全馆、导入图片和跨主题创作。

### 存储与交互

- 每个城市以 `type-atlas-press-v2-城市编号` 为 localStorage 键，选中图层另存于同名键加 `-active`。v1.7 旧键保持只读，检测到旧稿时提供独立 PNG 导出。拖动时复用已加载的字体和图片，画面在下一次浏览器刷新时更新。本地文件换路径、换浏览器、清除站点数据时可能读不到旧草稿。
- 一次连续拖动只提交一条历史，保留最近 60 次。Ctrl+Z 撤销，Ctrl+Shift+Z 重做，Ctrl+D 复制，方向键微调，Shift 加方向键移动十单位。拖动时按 Alt 临时关闭吸附。
- 本地图像可用 JPG、PNG 或 WebP。导入上限为 16 MB，浏览器草稿配额可能更小。若显示存储已满，应先导出 PNG。PNG 是成图，无法还原可编辑图层。
- 网页图版使用 11 张 CC0、10 张标注公有领域的图像，逐件信息见 [图版清单](图版来源.md)。馆藏名称和年代跟随真实图版。48 城演绎图、影片画面、签名标志和自导入图像另行看待，公开使用前按用途核对。

### 本轮 GitHub 参考

| 阅读入口 | 本项目实际采用的做法 |
| --- | --- |
| [Penpot 撤销事务](https://github.com/penpot/penpot/blob/develop/frontend/src/app/main/data/workspace/undo.cljs) · [tldraw 历史管理](https://github.com/tldraw/tldraw/blob/main/packages/editor/src/lib/editor/managers/HistoryManager/HistoryManager.ts) | 把连续拖动和连续输入合并，避免一次撤销只退一个像素 |
| [Moveable 的吸附](https://github.com/daybrush/moveable/blob/master/packages/react-moveable/src/ables/snappable/snap.ts) · [Konva 变换框](https://github.com/konvajs/konva/blob/master/src/shapes/Transformer.ts) | 比较边缘与中心距离，绘制对齐线，角点缩放和独立旋转手柄 |
| [Excalidraw](https://github.com/excalidraw/excalidraw) · [PPTist](https://github.com/pipipi-pikachu/PPTist) | 本地草稿、图层操作、预览和导出 |
| [Fabric.js](https://github.com/fabricjs/fabric.js) · [开源图片编辑器](https://github.com/ikuaitu/vue-fabric-editor) · [SVG-Edit](https://github.com/SVG-Edit/svgedit) | 区分素材库、画布对象和属性编辑区 |
| [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) | 展馆的工坊导览和分镜参考。原站影片许可与编辑器里的图像许可分别核对 |

这里列的是设计和工程参考。排字台由项目自身的 React、Canvas 代码实现，依赖以 package-lock.json 为准。

## v1.6 - 文档规范要点



\- \*\*文件路径\*\*：Technology.md、error.md、log.md、Develop.md 统一位于 Development 目录（大小写统一为 Development）。"Iog.md"为 log.md 笔误。

\- \*\*版本号规则\*\*：常规修改按 v1.x 递增（如 v1.6）；对最高指令的授权修订加后缀（如 v1.6-spec）。

\- \*\*冲突裁决\*\*：多条要求冲突时，一律"先询问、后执行"，不得自行取舍。

\- \*\*落盘确认\*\*：文档/代码修改在落盘前需经用户确认。

\- \*\*错误记录\*\*：error.md 每条错误需编号（E-YYYYMMDD-序号），并与 log.md 版本号关联；每次改代码前必读 error.md。

\- \*\*开发日志\*\*：每次写/改代码后须在 log.md 记录版本号、修改文件、每个文件的修改原因。

\- \*\*前置步骤\*\*：开发前先读 Technology.md；不存在则先新建并写入已知技术细节。

