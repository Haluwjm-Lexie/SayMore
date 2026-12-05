# SayMore 练口语 · 技术方案 / 数据模型 / API

> 来源说明：基于 TalkAI 竞品逆向研究的 SayMore 学习原型；截图中的原品牌与功能为竞品参考，文档所述规划不等同于当前实现。

> 目标：一份能直接照着写代码的技术说明。含选型、实时语音链路、表结构、接口契约、成本与合规。

---

## 1. 技术选型

| 层 | 推荐 | 备选 | 理由 |
|---|---|---|---|
| 客户端（上线） | **React Native 0.76 + Expo SDK 52 + TypeScript** | Flutter 3.24 | 一套代码双端；音频/录音生态成熟；热更新便于调 Prompt 相关文案 |
| 客户端（Demo/预览） | **Next.js 15 + Tailwind + shadcn/ui**（移动端 430×932 容器） | Vite + React | 浏览器直接跑，Web Speech API 可零成本验证语音闭环 |
| 状态管理 | Zustand + TanStack Query | Redux Toolkit | 轻、够用、缓存请求 |
| 动画 | Reanimated 3 / Framer Motion | Lottie | 波纹、气泡、卡片按压 |
| 后端 | **Node.js 20 + NestJS**（或 Python FastAPI） | Go | 与前端同语言，SSE/WS 生态好 |
| 实时通道 | **WebSocket（文本/事件）+ HTTP 流式音频分片** | WebRTC | 对话是「半双工轮次制」，WS 足够；WebRTC 留给可视通话 |
| ASR | 火山/阿里/腾讯**流式识别**（16k、中英混识） | Whisper large-v3（自建，成本高延迟大） | 中文口音与中英混说识别质量关键 |
| LLM | 主力：GPT-4o-mini / Qwen-Plus / Doubao-pro；评分：强模型 | Claude / Gemini | 对话要便宜快；评分要准 |
| TTS | 火山/微软 Azure（多音色、可指定英音/美音） | ElevenLabs（贵） | 角色需要不同音色；首帧延迟 ≤300ms |
| 存储 | PostgreSQL 16 + Redis 7 + S3/OSS | MySQL | JSONB 存角色配置、对话元数据 |
| 队列 | BullMQ（Redis） | Kafka | 报告生成、批改、推送 |
| 搜索 | Postgres 全文 + pgvector（角色/课程语义检索） | Meilisearch | 少一个组件 |
| 观测 | Sentry + OpenTelemetry + 自建埋点 | — | 语音链路要能看到分段耗时 |
| 部署 | 容器 + K8s / Serverless（API）+ 长连接用 ECS | — | WS 长连接不适合纯 Serverless |

> **给 Claude 做 Demo 时的简化**：Next.js 单仓 + Route Handlers + 内存/JSON 假数据 + 浏览器 `SpeechRecognition` + `speechSynthesis` + 可选 OpenAI 兼容接口。所有服务层用接口隔离，后续替换真实实现不改页面。

---

## 2. 总体架构

```mermaid
flowchart LR
  subgraph Client[客户端 RN / Web]
    UI[页面与组件]
    REC[录音 + VAD]
    PLAY[音频播放/打断]
    STORE[本地缓存/离线]
  end

  subgraph Edge[接入层]
    GW[API Gateway / WS Gateway<br/>鉴权·限流·灰度]
  end

  subgraph Core[业务服务]
    US[用户/订阅]
    RS[角色服务]
    CS[会话编排 Conversation Orchestrator]
    CO[纠错服务]
    CR[课程服务]
    WB[单词服务]
    TL[工具服务]
    RP[报告服务]
  end

  subgraph AI[AI 能力层]
    ASR[流式 ASR]
    LLM[LLM 路由/缓存]
    TTS[流式 TTS]
    MOD[内容安全审核]
  end

  subgraph Data[数据层]
    PG[(PostgreSQL)]
    RD[(Redis)]
    OSS[(对象存储)]
    MQ[(队列)]
  end

  UI --> GW
  REC -->|Opus 分片| GW --> CS
  CS --> ASR --> LLM --> MOD --> TTS --> PLAY
  CS --> CO
  CS --> RS
  CS --> RP
  US --> PG
  RS --> PG
  CS --> RD
  CR --> PG
  WB --> PG
  TL --> PG
  RP --> MQ --> PG
  OSS --- RP
```

### 2.1 会话编排（核心）

`Conversation Orchestrator` 负责一轮对话的状态机：

```
IDLE → LISTENING → ASR_PARTIAL → ASR_FINAL → LLM_STREAMING → MODERATING
     → TTS_STREAMING → SPEAKING → (用户打断 → LISTENING) → IDLE
```

- 每轮保存：用户音频 key、ASR 文本、LLM 原文、TTS 音频 key、纠错结果、耗时分段。
- 上下文窗口：最近 12 轮全文 + 更早的摘要（超过 12 轮触发滚动摘要），角色设定始终置顶。
- 纠错与对话**并行**：拿到 ASR final 后，同时发「对话生成」与「纠错生成」两个请求，纠错结果后到先展示骨架。

---

## 3. 实时语音链路

### 3.1 时序

```mermaid
sequenceDiagram
  participant U as 用户
  participant C as 客户端
  participant G as WS 网关
  participant A as ASR
  participant L as LLM
  participant T as TTS

  U->>C: 按住/点击说话
  C->>C: VAD 检测人声，Opus 20ms 分片
  C->>G: audio_chunk (seq)
  G->>A: 流式推流
  A-->>G: partial 文本
  G-->>C: asr_partial
  U->>C: 停止（点击/静音 800ms）
  C->>G: audio_end
  A-->>G: final 文本
  G-->>C: asr_final
  G->>L: chat(messages, role, scene)
  L-->>G: token 流
  G->>T: 按句合成（首句优先）
  T-->>G: 音频帧
  G-->>C: tts_chunk + subtitle
  C->>U: 播放（可打断）
```

### 3.2 延迟预算（P90）

| 阶段 | 预算 | 手段 |
|---|---|---|
| 停止说话 → ASR final | 300ms | 流式识别 + 端点检测 600–800ms 可调 |
| ASR final → LLM 首 token | 500ms | 小模型、短 system、缓存角色前缀（prompt caching） |
| 首 token → 首句 TTS 请求 | 100ms | 按标点/语气切句，首句 ≤20 字 |
| TTS 首帧 | 300ms | 流式 TTS、预连接、常用开场白预合成 |
| **合计（松开→出声）** | **≤1.2s** | 达不到时先出字幕，再出声 |

### 3.3 打断（Barge-in）

- 客户端播放时持续 VAD；检测到人声 → 立即 `stop()` 播放器、发送 `barge_in`。
- 服务端收到 `barge_in` → 取消 TTS 流、记录被打断位置、LLM 生成标记 `interrupted=true`。
- 被打断的句子在下轮上下文中标注「（用户打断）」，避免 AI 重复。

### 3.4 降级策略

| 故障 | 降级 |
|---|---|
| ASR 超时/失败 | 提示「没听清，再说一次」+ 文字输入兜底 |
| LLM 超时 3s | 播放兜底话术（角色化）「让我想想…你刚才说？」并重试一次 |
| TTS 失败 | 只出字幕 + 系统 TTS 兜底 |
| WS 断连 | 指数退避重连（1/2/4/8s），会话 ID 保持，恢复最近 20 条 |
| 全链路不可用 | 切「文字练习模式」，功能降级但不断聊 |

---

## 4. 服务模块职责

| 模块 | 职责 | 关键点 |
|---|---|---|
| 用户/订阅 | 注册登录、设备、订阅状态、额度 | 额度校验放网关侧，避免绕过 |
| 角色服务 | 角色 CRUD、标签、人设 JSON、音色、上下架 | 角色配置版本化，支持灰度 |
| 会话编排 | 轮次状态机、上下文、打断、限流 | 无状态 + Redis 会话；水平扩展 |
| 纠错服务 | 语法/用词/发音纠错、双版本改写 | 独立模型调用，JSON 输出，失败不影响对话 |
| 课程服务 | 课程/章节/脚本/进度 | 课程即「带剧本的会话模板」 |
| 单词服务 | 词书、学习计划、SM-2 复习 | 每日 00:00 生成任务 |
| 工具服务 | 20+ 工具的输入输出模板 | 配置化：`tool.type = dialogue / generate / quiz` |
| 报告服务 | 会话报告、评分、分享图 | 异步队列生成，前端轮询/WS 推送 |
| 内容安全 | 输入输出双向审核、未成年人策略 | 命中即拦截 + 换话题，不报错 |

---

## 5. 数据模型

### 5.1 ER 概览

```mermaid
erDiagram
  USERS ||--o{ CONVERSATIONS : has
  USERS ||--o{ USER_WORDS : learns
  USERS ||--o{ SUBSCRIPTIONS : buys
  USERS ||--o{ DAILY_STATS : generates
  ROLES ||--o{ CONVERSATIONS : used_in
  CONVERSATIONS ||--o{ MESSAGES : contains
  MESSAGES ||--o{ CORRECTIONS : produces
  COURSES ||--o{ LESSONS : contains
  LESSONS ||--o{ CONVERSATIONS : instantiates
  WORDBOOKS ||--o{ WORDS : contains
  WORDS ||--o{ USER_WORDS : tracked
  TOOLS ||--o{ TOOL_SESSIONS : used_in
```

### 5.2 核心 DDL（PostgreSQL）

```sql
-- 用户
CREATE TABLE users (
  id              BIGSERIAL PRIMARY KEY,
  phone           VARCHAR(20) UNIQUE,
  nickname        VARCHAR(40) NOT NULL DEFAULT '学习者',
  avatar_url      TEXT,
  level           VARCHAR(16) DEFAULT 'beginner',   -- beginner/elementary/intermediate/advanced
  goal            VARCHAR(24),                      -- ielts/daily/k12/work/zero
  accent          VARCHAR(8)  DEFAULT 'en-US',
  is_minor        BOOLEAN     DEFAULT FALSE,
  minor_mode      BOOLEAN     DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT now(),
  last_active_at  TIMESTAMPTZ
);

-- 角色
CREATE TABLE roles (
  id              BIGSERIAL PRIMARY KEY,
  code            VARCHAR(40) UNIQUE NOT NULL,       -- charlie / lisa / dylan
  name            VARCHAR(60) NOT NULL,
  avatar_url      TEXT,
  cover_url       TEXT,
  intro           TEXT NOT NULL,                     -- 卡片描述（≤60字）
  tags            JSONB DEFAULT '[]',                -- ["零基础","英国小男孩"]
  category        VARCHAR(24),                       -- kid/exam/work/interest/assistant
  difficulty      SMALLINT DEFAULT 1,                -- 1-4
  accent          VARCHAR(8) DEFAULT 'en-GB',
  voice_id        VARCHAR(64),
  persona         JSONB NOT NULL,                    -- 完整人设（见 05 文档）
  correction_mode VARCHAR(16) DEFAULT 'bilingual',   -- bilingual/english/off
  is_pro          BOOLEAN DEFAULT FALSE,
  status          SMALLINT DEFAULT 1,                -- 1 上架 0 下架
  sort_weight     INT DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT now()
);

-- 会话
CREATE TABLE conversations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         BIGINT REFERENCES users(id),
  role_id         BIGINT REFERENCES roles(id),
  scene_id        BIGINT,
  lesson_id       BIGINT,
  source          VARCHAR(24),                       -- home/role/scene/course/tool
  status          VARCHAR(16) DEFAULT 'active',      -- active/finished/aborted
  turn_count      INT DEFAULT 0,
  duration_ms     INT DEFAULT 0,
  score           NUMERIC(4,1),
  summary         JSONB,
  started_at      TIMESTAMPTZ DEFAULT now(),
  ended_at        TIMESTAMPTZ
);

-- 消息
CREATE TABLE messages (
  id              BIGSERIAL PRIMARY KEY,
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
  seq             INT NOT NULL,
  role            VARCHAR(12) NOT NULL,              -- user/assistant/system
  text            TEXT,
  audio_key       TEXT,
  audio_ms        INT,
  asr_conf        NUMERIC(4,3),
  ttft_ms         INT,
  tokens_in       INT,
  tokens_out      INT,
  interrupted     BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT now(),
  UNIQUE (conversation_id, seq)
);

-- 纠错
CREATE TABLE corrections (
  id              BIGSERIAL PRIMARY KEY,
  message_id      BIGINT REFERENCES messages(id) ON DELETE CASCADE,
  conversation_id UUID,
  original        TEXT NOT NULL,
  has_error       BOOLEAN DEFAULT TRUE,
  issues          JSONB,        -- [{"type":"tense","span":"go","hint":"过去式"}]
  simple_version  TEXT,
  business_version TEXT,
  pronunciation   JSONB,        -- {"word":"networking","ipa":"...","tip":"重音在首音节"}
  created_at      TIMESTAMPTZ DEFAULT now()
);

-- 课程
CREATE TABLE courses (
  id          BIGSERIAL PRIMARY KEY,
  title       VARCHAR(80) NOT NULL,
  subtitle    TEXT,
  cover_url   TEXT,
  category    VARCHAR(24),        -- english/travel/kids/daily/self/work
  level_from  VARCHAR(16),
  level_to    VARCHAR(16),
  lesson_cnt  INT DEFAULT 0,
  is_pro      BOOLEAN DEFAULT FALSE,
  free_lessons INT DEFAULT 1,
  sort_weight INT DEFAULT 0,
  status      SMALLINT DEFAULT 1
);

CREATE TABLE lessons (
  id          BIGSERIAL PRIMARY KEY,
  course_id   BIGINT REFERENCES courses(id),
  seq         INT,
  title       VARCHAR(80),
  objective   TEXT,
  script      JSONB,   -- {"role_code":"...","opening":"...","goals":[...],"key_phrases":[...],"steps":[...]}
  duration_min INT DEFAULT 8
);

CREATE TABLE lesson_progress (
  user_id     BIGINT,
  lesson_id   BIGINT,
  progress    SMALLINT DEFAULT 0,   -- 0-100
  finished_at TIMESTAMPTZ,
  PRIMARY KEY (user_id, lesson_id)
);

-- 单词
CREATE TABLE wordbooks (
  id        BIGSERIAL PRIMARY KEY,
  name      VARCHAR(40),        -- 雅思核心 / KET / 商务
  total     INT,
  cover_url TEXT
);

CREATE TABLE words (
  id        BIGSERIAL PRIMARY KEY,
  book_id   BIGINT REFERENCES wordbooks(id),
  word      VARCHAR(64),
  phonetic  VARCHAR(64),
  meaning   TEXT,
  example   TEXT,
  example_cn TEXT,
  audio_url TEXT
);

CREATE TABLE user_words (
  user_id     BIGINT,
  word_id     BIGINT,
  state       SMALLINT DEFAULT 0,   -- 0 新词 1 学习中 2 已掌握
  ease        NUMERIC(3,2) DEFAULT 2.5,
  interval_d  INT DEFAULT 0,
  due_at      DATE,
  correct_cnt INT DEFAULT 0,
  wrong_cnt   INT DEFAULT 0,
  updated_at  TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, word_id)
);

-- 订阅
CREATE TABLE subscriptions (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT REFERENCES users(id),
  sku         VARCHAR(32),       -- pro_month/pro_quarter/pro_year/pro_life
  price_cents INT,
  status      VARCHAR(16),       -- active/expired/refunded
  started_at  TIMESTAMPTZ,
  expires_at  TIMESTAMPTZ,
  channel     VARCHAR(16),       -- apple/wechat/alipay
  order_no    VARCHAR(64) UNIQUE
);

-- 日统计（连胜/任务）
CREATE TABLE daily_stats (
  user_id       BIGINT,
  stat_date     DATE,
  chat_cnt      INT DEFAULT 0,
  turn_cnt      INT DEFAULT 0,
  word_learned  INT DEFAULT 0,
  word_reviewed INT DEFAULT 0,
  minutes       INT DEFAULT 0,
  checked_in    BOOLEAN DEFAULT FALSE,
  PRIMARY KEY (user_id, stat_date)
);

-- 工具
CREATE TABLE tools (
  id        BIGSERIAL PRIMARY KEY,
  code      VARCHAR(40) UNIQUE,
  title     VARCHAR(40),
  subtitle  VARCHAR(40),
  icon_url  TEXT,
  type      VARCHAR(16),          -- dialogue/generate/quiz
  config    JSONB,                -- 模型、prompt、输出 schema
  practice_cnt BIGINT DEFAULT 0,
  is_pro    BOOLEAN DEFAULT FALSE,
  status    SMALLINT DEFAULT 1,
  sort_weight INT DEFAULT 0
);
```

### 5.3 索引与容量

```sql
CREATE INDEX idx_msg_conv ON messages(conversation_id, seq);
CREATE INDEX idx_conv_user_time ON conversations(user_id, started_at DESC);
CREATE INDEX idx_user_words_due ON user_words(user_id, due_at) WHERE state < 2;
CREATE INDEX idx_roles_cat ON roles(category, sort_weight DESC) WHERE status = 1;
```

容量估算（10 万 DAU）：消息表日增约 300 万行 → 按月分区 `PARTITION BY RANGE (created_at)`；90 天前的音频 key 清理，文本归档到冷存储。

---

## 6. API 契约

### 6.1 REST（节选）

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/v1/auth/sms` | 发送验证码 |
| POST | `/v1/auth/login` | 手机号/第三方登录，返回 token |
| GET | `/v1/me` | 用户信息 + 订阅 + 额度 + 连胜 |
| PATCH | `/v1/me` | 更新资料/目标/口音 |
| GET | `/v1/roles?category=&level=&accent=&page=` | 角色列表 |
| GET | `/v1/roles/:id` | 角色详情 |
| POST | `/v1/roles/:id/favorite` | 收藏 |
| POST | `/v1/conversations` | 创建会话 `{role_id, scene_id?, lesson_id?, source}` |
| POST | `/v1/conversations/:id/finish` | 结束并触发报告 |
| GET | `/v1/conversations/:id/report` | 报告（未生成返回 202） |
| GET | `/v1/conversations?cursor=` | 历史 |
| POST | `/v1/conversations/:id/correction` | 手动请求纠错（重试） |
| GET | `/v1/courses?category=` | 课程列表 |
| GET | `/v1/courses/:id` | 课程详情（含章节） |
| POST | `/v1/lessons/:id/start` | 开始章节（返回脚本+会话） |
| POST | `/v1/lessons/:id/progress` | 上报进度 |
| GET | `/v1/wordbooks` | 词书列表 + 我的进度 |
| GET | `/v1/wordbooks/:id/today` | 今日任务（新词+复习） |
| POST | `/v1/words/:id/answer` | 提交作答 `{result, mode}` |
| GET | `/v1/tools?category=` | 工具列表 |
| POST | `/v1/tools/:code/run` | 执行工具（generate 类） |
| GET | `/v1/plans` | 套餐与价格 |
| POST | `/v1/orders` | 下单 |
| POST | `/v1/orders/:no/pay` | 拉起支付 |
| POST | `/v1/webhooks/apple` | Apple 订阅回调 |

### 6.2 WebSocket 协议

连接：`wss://api.example.com/ws?token=...&conversation_id=...`

**上行（client → server）**

```json
{"type":"audio_start","format":"opus","sampleRate":16000,"seq":0}
{"type":"audio_chunk","seq":1,"data":"<base64 20ms>"}
{"type":"audio_end"}
{"type":"barge_in"}
{"type":"text_input","text":"I went to Beijing last week"}
{"type":"control","action":"change_topic","payload":{"topic":"旅行"}}
{"type":"control","action":"update_settings","payload":{"speed":1.0,"accent":"en-US","blind":true}}
```

**下行（server → client）**

```json
{"type":"asr_partial","text":"I go to"}
{"type":"asr_final","text":"I go to Beijing last week","confidence":0.92,"message_id":123}
{"type":"llm_delta","message_id":124,"text":"Oh nice! "}
{"type":"correction","message_id":123,"data":{"has_error":true,"issues":[{"type":"tense","span":"go","hint":"应为 went"}],"simple":"I went to Beijing last week.","business":"I travelled to Beijing last week.","pronunciation":{"word":"travelled","tip":"重音在首音节"}}}
{"type":"tts_start","message_id":124,"sentence":0}
{"type":"tts_chunk","message_id":124,"seq":0,"data":"<base64>"}
{"type":"tts_end","message_id":124}
{"type":"usage","turn":7,"remaining":13}
{"type":"error","code":"ASR_TIMEOUT","message":"没听清，再说一次？"}
```

### 6.3 关键请求示例

```http
POST /v1/conversations
Authorization: Bearer <token>
Content-Type: application/json

{
  "role_id": 12,
  "scene_id": null,
  "lesson_id": null,
  "source": "home"
}
```

```json
{
  "conversation_id": "0f3a...",
  "role": {"id": 12, "name": "英语纠错官Lisa", "voice_id": "zh_female_...", "accent": "en-US"},
  "opening": {"text": "Hi，我是Lisa。我会用中文对你说出的英语进行纠错及润色，再用英语维持对话，我们开始吧! What's new today?", "audio_url": "https://..."},
  "quota": {"chat_remaining": 20, "is_pro": false},
  "settings": {"blind_mode": true, "speed": 1.0, "correction_mode": "bilingual"}
}
```

### 6.4 错误码

| code | 含义 | 客户端处理 |
|---|---|---|
| `QUOTA_EXCEEDED` | 额度用尽 | 弹付费墙 |
| `ASR_TIMEOUT` | 识别超时 | 提示重说 + 文字兜底 |
| `MODERATION_BLOCKED` | 内容拦截 | 换话题，不报错 |
| `ROLE_OFFLINE` | 角色下架 | 推荐相似角色 |
| `RATE_LIMITED` | 频率限制 | 倒计时提示 |
| `SUB_EXPIRED` | 会员过期 | 降级为免费额度 |

---

## 7. 模型调用封装

```
LLM Router
├── 对话（低延迟）：gpt-4o-mini / qwen-plus，temperature 0.8，max_tokens 160
├── 纠错（结构化）：同模型 + JSON mode，temperature 0.2
├── 评分（准确）：gpt-4o / claude-sonnet，temperature 0
└── 内容生成（课程脚本/工具）：离线批处理，temperature 0.7
```

要点：
1. **Prompt 缓存**：角色 system prompt + 课程脚本作为前缀缓存，降低 30–50% 成本与首 token 延迟。
2. **长度控制**：AI 单轮回复 ≤ 2 句 / 35 词（儿童角色 ≤ 20 词），强制 `max_tokens`。
3. **并发**：同一会话串行，避免交错；不同会话并发上限按用户等级。
4. **重试**：LLM 超时 1 次重试，仍失败走兜底话术；纠错失败直接不展示（不阻塞）。
5. **幂等**：`message_id` 作为幂等键，防重复扣额度。

---

## 8. 成本模型（估算，需按实际供应商核价）

假设：DAU 10,000，人均日对话 10 分钟 / 25 轮。

| 项 | 单价假设 | 日用量 | 日成本 |
|---|---|---|---|
| 流式 ASR | ¥1.2/小时 | 1,667 小时 | ¥2,000 |
| TTS | ¥0.3/万字符 | 25 轮 × 45 字 × 1 万 = 1,125 万字符 | ¥338 |
| LLM 对话 | ¥0.002/千 token（入）+ ¥0.008（出） | 25 万轮 × (900 in + 60 out) | ¥570 |
| LLM 纠错 | 同上，约 300 in / 120 out | 25 万次 | ¥390 |
| 存储/带宽 | — | — | ¥300 |
| **合计** | | | **≈ ¥3,600/天 ≈ ¥0.36/用户/天** |

优化方向：
- 端侧 VAD 减少无效音频上传（省 20–30% ASR）；
- 开场白、常用句预合成缓存（TTS 降 40%）；
- 免费用户对话用更小模型 + 更短上下文；
- 纠错仅在「有明显错误」时调用（先用规则/小模型判别）；
- 年付用户 LTV 需 ≥ ¥120 才能覆盖（ARPU 目标）。

---

## 9. 安全与合规

1. **资质**：生成式 AI 服务备案；App 备案；ICP；未成年人网络保护。
2. **AI 标识**：所有 AI 生成文本/语音在界面标注「内容由 AI 生成」；分享海报同样标注。
3. **内容审核**：输入（ASR 文本）与输出双向审核；命中政治/色情/暴力/自伤/违法 → 拦截 + 角色化转移话题 + 记录。
4. **未成年人**：`minor_mode` 关闭毒舌/恋爱/职场类角色；关闭全部付费入口与促销弹窗；默认更慢语速；对话轮次限制；家长可设置时长。
5. **隐私**：麦克风权限说明；音频默认不落盘（仅流式）；文本 90 天；提供「删除我的数据」「注销账号」；隐私政策列明第三方 SDK（ASR/TTS/统计/支付）。
6. **支付**：iOS 虚拟商品走 IAP（不得引导外部支付）；Android 走微信/支付宝；自动续费明示与取消入口。
7. **防滥用**：设备指纹 + 频控；免费额度按设备+账号双维度；异常调用告警。

---

## 10. 可观测性

必须埋的分段耗时（每轮一条 trace）：

```
audio_upload_ms | asr_first_ms | asr_final_ms | llm_ttft_ms |
tts_first_ms | total_ms | interrupted | moderation_hit
```

看板：
- 端到端延迟 P50/P90/P99（按机型/网络）；
- 每轮 token 与成本；
- 纠错命中率、采纳率；
- 会话异常率（断连、超时、拦截）。

---

## 11. 客户端工程结构（RN / Next 通用思路）

```
src/
├── app/                    # 路由（expo-router / next app）
│   ├── (tabs)/
│   │   ├── chat.tsx        # P01 对话（默认落地）
│   │   ├── home.tsx        # P02 练口语
│   │   ├── courses.tsx     # P03 AI精讲课
│   │   ├── roles.tsx       # P04 角色
│   │   └── me.tsx          # P05 我的
│   ├── chat/[roleId].tsx   # 会话详情（若对话不从 Tab 进入）
│   ├── report/[id].tsx     # P09
│   ├── tools/index.tsx     # P03
│   ├── tool/[code].tsx     # P15
│   ├── scenes.tsx          # P07
│   ├── words/[bookId].tsx  # P10
│   └── paywall.tsx         # P12
├── components/
│   ├── ui/                 # Button, Card, Chip, Sheet, Toast, Skeleton
│   ├── role/               # RoleCard, RoleTag, RoleHeader
│   ├── chat/               # Bubble, CorrectionCard, MicButton, Toolbar
│   ├── course/             # CourseCard, LevelTag
│   └── word/               # WordCard, ProgressRing
├── features/               # 业务 hooks（useChat, useRecorder, useTTS）
├── lib/                    # api client, ws client, storage, analytics
├── styles/                 # tokens.ts（与 03 文档一一对应）
└── mocks/                  # roles.json, courses.json, tools.json, words.json
```

**接口隔离**：`lib/chat-engine.ts` 暴露 `start() / sendAudio() / sendText() / interrupt() / on(event)`；Demo 用 `MockEngine`（定时吐字 + Web Speech），生产用 `WsEngine`，页面不改。
