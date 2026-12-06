import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const getArg = (k, d) => {
    const i = args.indexOf(`--${k}`);
    return i >= 0 ? args[i + 1] : d;
};

const cfg = JSON.parse(readFileSync('sources.json', 'utf8'));
const mode = getArg('mode', 'local');
const rsshubBase = getArg('rsshub', 'http://127.0.0.1:1200');
const pagesBase = getArg('pages', '').replace(/\/$/, '');
const out = getArg('out', mode === 'pages' ? 'opml/ai-frontier.pages.opml' : 'opml/ai-frontier.opml');

if (mode === 'pages' && !pagesBase) {
    console.error('pages 模式必须提供 --pages https://<user>.github.io/<repo>');
    process.exit(1);
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const feedUrl = (s) => {
    if (s.via === 'direct') return s.url;
    if (mode === 'pages') return `${pagesBase}/feeds/${s.slug}.xml`;
    return `${rsshubBase}${s.url}`;
};

const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<opml version="2.0">',
    '  <head>',
    `    <title>AI 前沿情报站${mode === 'pages' ? '（云端版）' : '（本地版）'}</title>`,
    `    <dateCreated>${new Date().toUTCString()}</dateCreated>`,
    '  </head>',
    '  <body>',
];

for (const cat of cfg.categories) {
    const items = cfg.sources.filter((s) => s.cat === cat && !s.disabled);
    if (!items.length) continue;
    lines.push(`    <outline text="${esc(cat)}" title="${esc(cat)}">`);
    for (const s of items) {
        lines.push(
            `      <outline type="rss" text="${esc(s.title)}" title="${esc(s.title)}" xmlUrl="${esc(feedUrl(s))}" htmlUrl="${esc(s.home)}"/>`
        );
    }
    lines.push('    </outline>');
}

lines.push('  </body>', '</opml>');
writeFileSync(out, lines.join('\n') + '\n', 'utf8');
console.log(`OPML 已生成：${out}（模式=${mode}，源=${cfg.sources.length}）`);
