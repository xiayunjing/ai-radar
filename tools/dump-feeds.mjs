import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const cfg = JSON.parse(readFileSync('sources.json', 'utf8'));
const RSSHUB = process.env.RSSHUB_BASE || 'http://127.0.0.1:1200';
const OUT_DIR = 'public/feeds';
mkdirSync(OUT_DIR, { recursive: true });

const only = cfg.sources.filter((s) => s.via === 'rsshub' && !s.disabled);
console.log(`待抓取 RSSHub 源：${only.length} 条`);

const report = [];
for (const s of only) {
    const url = `${RSSHUB}${s.url}`;
    try {
        const res = await fetch(url, { signal: AbortSignal.timeout(90000) });
        const body = await res.text();
        const n = (body.match(/<(item|entry)[ >]/g) || []).length;
        const ok = res.status === 200 && n > 0 && body.includes('<');
        if (!ok) throw new Error(`status=${res.status} items=${n}`);
        writeFileSync(join(OUT_DIR, `${s.slug}.xml`), body, 'utf8');
        report.push({ slug: s.slug, ok: true, items: n });
        console.log(`PASS  ${s.slug.padEnd(24)} ${n} 条`);
    } catch (e) {
        // 失败时保留上一轮文件，避免订阅地址变成 404
        const kept = existsSync(join(OUT_DIR, `${s.slug}.xml`));
        report.push({ slug: s.slug, ok: false, keptPrev: kept, err: String(e.message).slice(0, 80) });
        console.log(`FAIL  ${s.slug.padEnd(24)} ${String(e.message).slice(0, 80)}${kept ? '（沿用上一轮）' : ''}`);
    }
}

const fails = report.filter((r) => !r.ok).length;
writeFileSync('feeds-report.json', JSON.stringify({ at: new Date().toISOString(), report }, null, 2), 'utf8');
console.log(`\n成功 ${report.length - fails}/${report.length}，失败 ${fails}`);
// 单条失败不阻断发布（避免一条源挂掉导致整站断更），但全挂必须失败
process.exit(fails === report.length ? 1 : 0);
