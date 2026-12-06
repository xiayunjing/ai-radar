# AI 前沿情报站

把 OpenAI、Anthropic、Google DeepMind、Meta AI、xAI 等前沿 AI 公司的一手信息，聚合成一组可直接订阅的 RSS。

所有抓取在 GitHub Actions 上完成，结果以静态 XML 发布到 GitHub Pages。不需要服务器、不需要常开电脑、不使用付费 API。

## 架构

```
GitHub Actions（每 20 分钟）
   └─ 拉起自建 RSSHub 实例
        └─ 抓取 24 条需要转换的源（X / YouTube / 知乎 / 官方博客）
   └─ 与 10 条原生 RSS 源合并
        └─ 生成 public/feeds/*.xml 与 public/ai-frontier.opml
             └─ 发布到 GitHub Pages
                  └─ 任意 RSS 阅读器订阅
```

## 为什么需要这一层

多数聚合方案都卡在同一个地方：X、YouTube、知乎都没有可用的原生 RSS，而 X 的官方 API 按条计费。RSSHub 能把它们转成标准 RSS，但公共实例对机房 IP 限流、自家电脑又不可能 7×24 在线。

用 Actions 定时预先生成静态文件，把「抓取」和「阅读」解耦：阅读端永远拿到的是静态 200，不会因源站抖动或实例重启而失败。

## 目录

| 路径 | 作用 |
| --- | --- |
| `sources.json` | 单一事实来源：全部信源的定义、分类、抓取方式 |
| `tools/dump-feeds.mjs` | 调用本地 RSSHub，把 24 条源落成静态 XML，并输出抓取报告 |
| `tools/build-opml.mjs` | 由 `sources.json` 生成 OPML（本地版 / 云端版两种地址模式） |
| `tools/build-index.mjs` | 生成源状态页，显示每条源最近一次抓到多少条 |
| `tools/verify-opml.mjs` | 逐条核验 OPML 内所有订阅地址，输出通过率 |
| `.github/workflows/build-ai-feeds.yml` | 上述流程的定时编排与 Pages 发布 |

## 使用

1. 仓库提交后，Actions 会自动按 20 分钟一轮运行；也可在 Actions 页面手动 Run 一次。
2. 首次运行成功后，仓库的 GitHub Pages 站点即为订阅入口。
3. 订阅 `https://<用户名>.github.io/ai-radar/ai-frontier.opml`，或单独订阅 `feeds/<slug>.xml`。

## 已知限制

- **不是秒级实时**：刷新周期 20 分钟，属准实时。
- **X 源默认关闭**：X 封禁机房 IP，GitHub Actions 上所有 X 路由均返回 503（实测，见首次运行日志）。家用宽带可以抓到，但无法 7×24。当前用 Techmeme / The Verge AI / The Decoder / TLDR AI / MIT Tech Review 补位。要恢复 X：在仓库 Secrets 增加 `TWITTER_AUTH_TOKEN`（你的 X 登录 cookie），然后把 `sources.json` 里对应条目的 `disabled` 删掉。该 token 数周至数月会失效，需人工重新导出。
- **知乎只能取热榜**：按话题抓取需要 `ZHIHU_COOKIES` 且依赖浏览器内核，成本过高，未启用。热榜是全站内容，需在阅读器侧用关键词过滤。
- **arXiv 未接入**：RSSHub 路由与官方 RSS 从本网络均返回 403/503。
- **Reddit 未接入**：`reddit.com/r/*/.rss` 对机房 IP 返回 429。
- **某条源临时失败时沿用上一轮文件**，不会让订阅地址变成 404；状态页会把它标黄。
- GitHub Actions 的 cron 在高峰期可能延迟，极端情况下会跳过某一轮。

## 增删信源

只改 `sources.json`，然后重新运行 Actions。`slug` 决定静态文件名与 Pages 地址，改名会导致已订阅地址失效，请谨慎。
