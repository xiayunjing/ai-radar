# Folo 配置：从订阅到 AI 摘要

整套数据侧已经跑在云端，你只需要在客户端把它接上。以下每一步都能照着点。

## 1. 导入订阅

订阅入口（固定地址，不会变）：

```
https://xiayunjing.github.io/ai-radar/ai-frontier.opml
```

桌面端 Folo → 左下角 **设置** → **订阅源** → **导入 OPML**，粘贴上面这个链接（或先把链接在浏览器打开，Folo 会自动识别订阅）。

导入后会自动出现 5 个文件夹：

- **01 实时快讯** — Techmeme、The Verge AI、The Decoder、OpenAI/Anthropic 官方新闻、Google AI 博客、量子位、TechCrunch AI
- **02 每日精选** — OpenAI Research、DeepMind 博客、Import AI、One Useful Thing、Simon Willison、TLDR AI
- **03 深度技术** — Anthropic Engineering / Research、Google Research、Lilian Weng、Hugging Face 博客
- **04 行业动态** — Meta AI 博客、知乎热榜、MIT Technology Review AI
- **05 产品发布** — OpenAI Developers 博客、五个官方 YouTube 频道、两个 GitHub Releases

源状态页（看每条源最近抓到几条）：https://xiayunjing.github.io/ai-radar/

## 2. 接 AI（自带 Key，不买 Folo 订阅）

设置 → **AI** → 添加提供方 → 选 **OpenAI 兼容**，按你手上的 Key 填：

| 提供方 | Base URL | 模型 | 成本 |
| --- | --- | --- | --- |
| DeepSeek | `https://api.deepseek.com` | `deepseek-chat` | 约 ¥1/百万 token，日常阅读一个月几毛 |
| 智谱 | `https://open.bigmodel.cn/api/paas/v4` | `glm-4-flash` | 有免费额度 |
| 本地 Ollama | `http://127.0.0.1:11434/v1` | `qwen3:8b` | 完全免费，摘要质量一般 |

填好后打开两个开关：

- **自动翻译** → 目标语言选中文（外文源会变成中英对照）
- **自动摘要** → 新条目自动生成摘要

这一步之后，OpenAI/DeepMind 那些英文长文就不需要你逐字读了。

## 3. 每日简报（AI Tasks）

设置 → **AI Tasks** → 新建，时间设 **08:30**，投递方式选邮件或 Telegram。

提示词可以直接用这段：

```
阅读今天「01 实时快讯」「02 每日精选」「03 深度技术」三个文件夹里的全部新条目，
按对 AI 行业的影响程度排序，输出 10-15 条：

每条格式：
- 标题
- 一句话结论（谁做了什么，影响什么）
- 为什么值得关注（不超过 30 字）

最后用三行总结：今天最重要的产品发布、最重要的技术进展、最值得跟进的一条。
忽略融资、人事、股价类内容，除非伴随产品发布。
```

## 4. 分类与关键词

5 个分类已经随 OPML 建好，不需要手动建。

关键词高亮用 **Spotlight**：设置 → Spotlight，把关心的词加进去，命中会在时间线里标色。

```
OpenAI, Anthropic, Claude, Gemini, DeepMind, Llama, Meta AI, xAI, Grok,
Mistral, Qwen, DeepSeek, 开源权重, 推理成本, agent, 多模态, benchmark
```

## 5. 手机同步

App Store / Google Play 搜 **Folo**，用同一个账号登录（邮箱或 GitHub）。订阅、已读状态、星标自动同步，桌面端读到哪，手机接着读。

Windows 桌面版已经装好了，开始菜单搜 Folo 即可。

## 6. 能力边界（先说清楚，免得你等一个不存在的东西）

- **没有逐条重要性打分**。Folo 原生不提供「每条新闻 0-10 分」的排序，只有 AI 简报里可以按重要性重排。要逐条评分得自己再搭一层，当前没做。
- **关键词提取不落库**。Spotlight 是实时高亮，不是结构化标签，不能按标签筛选历史。
- **X 目前是关闭的**。原因见下。
- **刷新是准实时**，20 分钟一轮，不是秒级。

## 7. X 为什么关着，怎么开

X 封禁机房 IP。实测在 GitHub Actions 上，9 个 X 路由全部返回 503；而在你家宽带下能抓到（免费通道每次约 5 条）。可选镜像 xcancel / nitter 系列也已全灭（451 / 403 / 410）。

要恢复 X：

1. 用浏览器登录 X，导出 `auth_token` cookie
2. 仓库 Settings → Secrets and variables → Actions → 新建 `TWITTER_AUTH_TOKEN`
3. 在 `sources.json` 里把对应条目的 `"disabled": true` 删掉，提交

代价：该 token 数周至数月失效一次，失效后 X 源会沿用上一轮的旧内容（不会变 404），需要你重新导出。

## 8. 维护

- 加源 / 删源：只改 `sources.json`，提交后 20 分钟内自动生效
- `slug` 决定静态文件地址，改了会让该源的订阅地址失效
- 手动触发一次抓取：仓库 Actions → build-ai-feeds → Run workflow
