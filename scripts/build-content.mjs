// Regenerates src/content/catalog.json (metadata + word counts) from src/content/bodies.json.
// Run after editing article text: `node scripts/build-content.mjs`. CI checks it is up to date.
import { readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../src/content/', import.meta.url)
const catalog = JSON.parse(readFileSync(new URL('catalog.json', root)))
const bodies = JSON.parse(readFileSync(new URL('bodies.json', root)))

const strip = (s) => s.replace(/\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\([^)\s]+\)/g, (_, b, i, a) => b ?? i ?? a)
const words = (s) => (strip(s).match(/[\p{L}\p{N}’']+/gu) ?? []).length
const text = (b) => (b.t === 'li' ? b.x.join(' ') : b.x)

let changed = 0
for (const a of catalog.articles) {
  const blocks = bodies[a.slug]
  if (!blocks) throw new Error(`No body for ${a.slug}`)
  const w = blocks.reduce((n, b) => n + words(text(b)), 0)
  if (a.words !== w) changed++
  a.words = w
}
const check = process.argv.includes('--check')
if (check && changed) {
  console.error(`catalog.json is stale for ${changed} article(s). Run: node scripts/build-content.mjs`)
  process.exit(1)
}
if (!check) writeFileSync(new URL('catalog.json', root), JSON.stringify(catalog, null, 1) + '\n')
console.log(`${catalog.articles.length} articles, ${catalog.articles.reduce((n, a) => n + a.words, 0)} words${check ? ' (up to date)' : ''}`)
