# SayMore 练口语 · 可运行高保真 Demo

![Claude](https://img.shields.io/badge/Claude-Prototype%20Development-D97757?style=for-the-badge&logo=claude&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

> 基于 Claude 辅助开发的英语口语原型，开展产品设计与迭代。

按 `01–06` 产品文档与 `ui/` 下 17 张真机截图实现的移动端 Web Demo：
**中文界面 + 英文对话**，430 × 932 手机画布，桌面居中显示手机外壳，窄屏自动全屏。

> **作品集定位：Education Project 002。** 本项目是基于 TalkAI 竞品逆向资料的学习型原型，并非其官方产品或独立原创商业成品。`ui/` 和历史提交包含第三方参考截图，公开发布前须确认授权或清理相关素材与历史。当前对话与纠错为规则及模板模拟，未接入真实 LLM；支付为模拟，未实现真实后端。产品文档中的规划不代表已交付。

> 所有代码、数据、样式均在本目录内。无需后端、无需 API Key，`npm install && npm run dev` 即可完整体验。

---

## 一、快速开始

```bash
cd "你的 SayMore 项目目录"
npm install
npm run dev        # http://localhost:4310
```

### 双击启动（Windows）

双击项目根目录的 `启动.bat`：自动检查 4310 端口，未运行则启动开发服务器，并在约 5 秒后自动打开浏览器。黑色窗口保持开启，关闭即停止服务。

手动打开方式：打开 PowerShell → `cd "你的 SayMore 项目目录"` → `npm run dev` → 终端出现 `✓ Ready in ...` 后访问 http://localhost:4310 。

> 这是 Next.js 应用，不能像单个 `.html` 文件那样双击直接打开，必须有一个本地服务在运行（`启动.bat` 就是替你完成这一步）。
> 手机预览：电脑与手机连同一 Wi-Fi，访问终端打印的 `Network:` 地址（如 `http://10.10.1.52:4310`）。

其他命令：

```bash
npm run build      # 生产构建（本次改名后需重新验证）
npm run start      # 以生产模式启动，端口 4310
```

要求 Node.js 18.18+（推荐 20+）。依赖已固定在 `package.json`：Next.js 15.5.29 / React 19.1.0 / Tailwind CSS 3.4 / Zustand 5.1 / lucide-react。

---

## 二、已实现页面

| 路由 | 内容 |
|---|---|
| `/` | 重定向到 `/home` |
| `/home` | 口语首页：外教 Hero 轮播、四入口、今日任务、今日话题、AI 外教双行卡、AI 精讲课、PRO 促销条、客服浮标 |
| `/discover` | 工具宫格 + 15 位角色卡（角色卡整幅渐变 + 大表情 + 电话键） |
| `/roles` | 角色库：搜索、分类、筛选面板（难度 / 口音 / 纠错风格）、PRO 角色拦截 |
| `/role/[id]` | 角色详情：人设、说话风格、开场白试听、相似外教、收藏、开始对话 |
| `/chat/[roleId]` | **核心对话页**：盲听、录音/模拟识别、流式回复、纠错卡（简单 / 商务）、收藏、换话题、对话设置、额度、结束并生成报告 |
| `/report/[id]` | 练习报告：时长、轮次、纠错点、新词、A2–C1 估算、四维能力条、逐轮纠错回顾 |
| `/courses` | AI 精讲课列表：分类、课程卡、情景模拟横滑 |
| `/course/[id]` | 课程详情：大纲、免费试学 / PRO 锁定、继续学习、进入对话式上课 |
| `/scenes` | 情景模拟：自定义情景 Sheet（描述 / 模板 / 角色 / 难度）、预设场景、工具推荐 |
| `/tools` | 工具广场：34+ 工具、分类、搜索 |
| `/tool/[code]` | 三种工具模板：生成式（作文批改 / 拍图 / 语法）、对话式（面试 / 俚语 / 辩论）、测验式（动物猜谜 / 单词） |
| `/words` | 词书选择：3 本词书、进度、切换当前词书 |
| `/words/[bookId]` | 背单词：翻转卡片、认识 / 不认识、5 题选择题、SM-2 简化复习状态、结果页 |
| `/me` | 我的：头像 / 相遇天数、PRO 卡、对话 & 上课 & 收藏、背单词进度、学习工具、设置入口 |
| `/me/stats` | 学习数据：等级、累计时长、近 7 天柱状图、最近练习记录 |
| `/me/favorites` | 收藏：好句 / 外教两个 Tab、朗读、删除 |
| `/me/settings` | 设置：目标、水平、口音、语速、纠错频率、盲听、自动朗读、提醒、未成年人模式、隐私、引导入口 |
| `/me/edit` | 编辑昵称、头像、目标与水平 |
| `/onboarding` | 3 步引导：目标 → 水平 → 口音，可跳过 |
| `/paywall` | 会员页：4 档套餐（月 38 / 季 88 / 年 268 / 终身 498）、权益、场景化文案、模拟支付 |

底部 5 个 Tab：**SayMore（对话）/ 练口语 / AI精讲课 / 角色 / 我的**，与截图高亮一致。

---

## 三、核心逻辑（全部离线可跑）

- **纠错引擎** `src/lib/corrections.ts`：20+ 条正则规则覆盖时态、主谓一致、中式表达、介词、用词、动词形式、单复数、冠词、大小写；输出 `issues / simple / business / pronunciation / praise`。商务版由正式化替换 + 话题尾句生成，PRO 用户可见。
- **回复引擎** `src/lib/reply.ts`：按角色风格（kid / animal / examiner / coach / slang / sassy / friendly / assistant）+ 话题关键词生成追问；中文输入会被温柔推回英语；雅思考官按 Part 1 节奏追问。
- **语音** `src/lib/speech.ts`：优先使用浏览器 `SpeechRecognition`；不支持或权限失败时自动进入「示例语音」模拟，保证对话流程永远能继续。朗读使用 `speechSynthesis`，支持美 / 英 / 澳口音与 0.8–1.2 倍速。
- **状态持久化** `src/lib/store.ts`：Zustand `persist`，key `saymore-store-v1`，保存 isPro、收藏、设置、词书进度、练习记录、连胜、金币、额度日期等。为避免 SSR 水合不一致，使用 `skipHydration` + `StoreBoot` 在客户端手动 rehydrate。
- **额度**：免费每日 20 轮，按日期自动重置；PRO 无限。额度用尽时输入区变为开通入口。
- **练习闭环**：对话 → 每轮纠错 → 结束确认 → 报告 → 再练一次 / 去学课程；对话来源可为角色、首页、话题、情景、课程。

---

## 四、与文档的有意偏差

以真机截图为准，以下为刻意调整：

1. **页面左右边距 16px**（文档写 28pt）：截图中内容区更贴近屏幕边缘。
2. **角色卡是整幅渐变 + 右侧大表情 + 右下绿色电话键**，不是白底小头像卡；文档后附的 v2 校正也支持这一点。
3. **对话页保留底部 TabBar**，并把首个 Tab「SayMore」设为高亮（对应截图 -9）。
4. **桌面预览增加模拟 iOS 状态栏**；移动端使用真实安全区。
5. **开发端口固定 4310**，避免与本机其他 3000 端口项目冲突。
6. **本地无真实支付 / 登录**：会员开通是模拟成功，不产生扣费；退出登录仅提示。
7. **纠错与回复是规则 / 模板引擎**，不是真实 LLM；因此复杂长句的纠错覆盖有限，但保证零配置、可复现、无网络依赖。
8. **角色 / 课程 / 单词数值**沿用文档中的合理默认值（15 位角色、12 门课、3 本词书、90 个带例句单词等）。

---

## 五、验收自测结果

- `npm run build`：通过（Next.js 15.5.29，18 个路由，类型检查通过）。
- 浏览器端到端（Chrome headless，430 × 932，脚本见 `.e2e/run.js`）：
  - 首页 / 对话 / 角色 / 课程 / 情景 / 工具 / 我的 / 词书 / 会员 / 引导全部返回 200；
  - 语音不支持时自动模拟：提交 → AI 回复 → 纠错卡出现；
  - 盲听气泡点击可显示文字；
  - 打字模式可完成一轮对话；
  - 结束确认 → 生成报告 → 报告含轮次、纠错、新词、能力维度；
  - 背单词 10 张卡 + 5 道选择题 → 本组完成；
  - 模拟支付后 isPro 写入 localStorage，跳转 `/me`；
  - 引导 3 步完成回到 `/home`；
  - 桌面与 430 宽下均无横向溢出；
  - **控制台无错误、无 hydration 警告、无 404**。
- 本地存储：`isPro`、收藏、设置、练习记录刷新后保留。

---

## 六、未实现 / Demo 边界

- 真实账号、支付、推送、客服会话、云端同步。
- 真实 ASR / TTS 服务与真实大模型（使用浏览器能力 + 规则引擎替代）。
- 未成年人模式目前只持久化开关，未接入内容过滤策略。
- 课程音视频、角色 Live2D / 3D 资产（当前用渐变 + 表情图形替代，满足「无外部图片」约束）。
- 埋点、A/B、风控与合规审核链路。

---

## 七、目录结构

```
SayMore/
├─ src/app/             # 页面路由（App Router）
│  ├─ home, discover, roles, role/[id]
│  ├─ chat/[roleId], report/[id]
│  ├─ courses, course/[id], scenes
│  ├─ tools, tool/[code]
│  ├─ words, words/[bookId]
│  ├─ me, me/stats, me/favorites, me/settings, me/edit
│  ├─ paywall, onboarding
│  └─ globals.css, layout.tsx, icon.svg
├─ src/components/      # StatusBar / TabBar / 角色卡 / 课程卡 / 纠错卡 / UI 原子
├─ src/data/            # 角色、课程、单词、场景、工具、话题等静态数据
├─ src/lib/             # store / corrections / reply / speech / utils
├─ .e2e/                # Playwright-core 端到端脚本（不参与构建）
├─ .shots/              # 自测截图（可删除）
├─ 01–06 产品文档 / ui/  # 原始逆向资料
└─ README.md
```

---

## 八、原始产品文档索引

| 文件 | 内容 |
|---|---|
| `01-PRD.md` | 产品定位、用户、指标、信息架构、功能清单、业务规则、埋点、合规、版本规划 |
| `02-页面与交互规格.md` | 截图页 + 推断页的逐页结构、组件、文案、状态、跳转 |
| `03-视觉设计规范.md` | 色彩、字体、间距、圆角、阴影、组件、动效 |
| `04-技术方案-数据模型-API.md` | 架构、实时语音链路、表结构、REST/WS 接口、成本与合规 |
| `05-AI能力与Prompt资产.md` | 角色人设、纠错 JSON、开场白、话题、课程脚本、雅思评分、安全策略 |
| `06-Claude开发提示词.md` | 总控提示词、分阶段提示词、验收清单 |
| `ui/` | 17 张 iPhone 真机截图（1290 × 2796） |
