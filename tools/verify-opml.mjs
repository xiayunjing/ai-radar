import { readFileSync } from 'node:fs';

const opmlPath = process.argv[2] || 'opml/ai-frontier.opml';
const xml = readFileSync(opmlPath, 'utf8');

const outlines = [...xml.matchAll(/<outline[^>]*type="rss"[^>]*\/>/g)].map((m) => m[0]);
const feeds = outlines
    .map((tag) => {
        const get = (k) => (tag.match(new RegExp(`${k}="([^"]*)"`)) || [])[1] || '';
        return { title: get('text'), url: get('xmlUrl') };
    })
    .filter((f) => f.url);

const one = async (f) => {
    const started = Date.now();
    try {
        const res = await fetch(f.url, {
            headers: { 'User-Agent': 'Mozilla/5.0 (compatible; FeedCheck/1.0)' },
            signal: AbortSignal.timeout(45000),
        });
        const body = await res.text();
        const n = (body.match(/<(item|entry)[ >]/g) || []).length;
        return { ...f, status: res.status, entries: n, ms: Date.now() - started };
    } catch (e) {
        return { ...f, status: 'ERR', entries: 0, ms: Date.now() - started, err: String(e.message).slice(0, 60) };
    }
};

const results = [];
for (const f of feeds) {
    results.push(await one(f));
    const r = results.at(-1);
    const ok = r.status === 200 && r.entries > 0;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${String(r.status).padEnd(4)} ${String(r.entries).padStart(4)}条 ${String(r.ms).padStart(6)}ms  ${r.title}`);
    if (!ok && r.err) console.log(`        ${r.err}`);
}

const okCount = results.filter((r) => r.status === 200 && r.entries > 0).length;
console.log(`\n合计 ${results.length} 条源，通过 ${okCount} 条，失败 ${results.length - okCount} 条`);
process.exit(okCount === results.length ? 0 : 1);
