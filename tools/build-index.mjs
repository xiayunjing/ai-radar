import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const getArg = (k, d) => {
    const i = args.indexOf(`--${k}`);
    return i >= 0 ? args[i + 1] : d;
};
const pages = getArg('pages', '').replace(/\/$/, '');
const out = getArg('out', 'public/index.html');

const cfg = JSON.parse(readFileSync('sources.json', 'utf8'));
let report = { report: [] };
try {
    report = JSON.parse(readFileSync('feeds-report.json', 'utf8'));
} catch {}

const stamp = report.at ? new Date(report.at).toISOString().replace('T', ' ').slice(0, 16) + ' UTC' : '尚未运行';
const okOf = (slug) => report.report.find((r) => r.slug === slug);

const rows = cfg.categories
    .map((cat) => {
        const items = cfg.sources.filter((s) => s.cat === cat && !s.disabled);
        const lis = items
            .map((s) => {
                const r = okOf(s.slug);
                const state = r ? (r.ok ? `${r.items} 条` : '抓取失败') : '待抓取';
                const href = s.via === 'direct' ? s.url : `${pages}/feeds/${s.slug}.xml`;
                return `        <li><a href="${href}">${s.title}</a><span class="${r && r.ok ? 'ok' : 'warn'}">${state}</span></li>`;
            })
            .join('\n');
        return `    <section>\n      <h2>${cat}</h2>\n      <ul>\n${lis}\n      </ul>\n    </section>`;
    })
    .join('\n');

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>AI 前沿情报站 · 源状态</title>
<style>
  :root{--bg:#fbfbfa;--fg:#1a1a19;--muted:#6b6b66;--line:#e6e4df;--ok:#2f7d5c;--warn:#b45309}
  @media (prefers-color-scheme:dark){:root{--bg:#141413;--fg:#eceae4;--muted:#9a9890;--line:#2c2b28;--ok:#5fbb96;--warn:#e8a53c}}
  *{box-sizing:border-box}
  body{margin:0;padding:48px 24px 72px;background:var(--bg);color:var(--fg);
       font:15px/1.65 ui-sans-serif,"PingFang SC","Noto Sans SC",system-ui,sans-serif}
  main{max-width:880px;margin:0 auto}
  h1{font-size:26px;letter-spacing:-.02em;margin:0 0 6px}
  .meta{color:var(--muted);font-size:13px;margin-bottom:36px}
  section{margin-bottom:32px}
  h2{font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;
     color:var(--muted);border-bottom:1px solid var(--line);padding-bottom:8px;margin:0 0 4px}
  ul{list-style:none;padding:0;margin:0}
  li{display:flex;justify-content:space-between;gap:16px;padding:9px 0;border-bottom:1px solid var(--line)}
  a{color:var(--fg);text-decoration:none;border-bottom:1px solid transparent}
  a:hover{border-bottom-color:var(--fg)}
  span{color:var(--muted);font-size:12px;white-space:nowrap;font-variant-numeric:tabular-nums}
  .ok{color:var(--ok)}
  .warn{color:var(--warn)}
  footer{color:var(--muted);font-size:12px;margin-top:40px;border-top:1px solid var(--line);padding-top:16px}
</style>
</head>
<body>
<main>
  <h1>AI 前沿情报站</h1>
  <div class="meta">最近一次抓取：${stamp} · 数据由 GitHub Actions 定时生成 · 订阅入口 <a href="./ai-frontier.opml">ai-frontier.opml</a> · <a href="./report/">今日 AI 报告</a></div>
${rows}
  <footer>每条源对应一个静态 XML，可直接导入任意 RSS 阅读器。刷新周期约 20 分钟。</footer>
</main>
</body>
</html>
`;

writeFileSync(out, html, 'utf8');
console.log(`首页已生成：${out}`);
