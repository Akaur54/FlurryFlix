/** Inline markup used in the article data: **bold**, *em* and [text](href). */
export type Inline = { k: 'text' | 'b' | 'i'; v: string } | { k: 'a'; v: string; href: string }

const TOKEN = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g

export function parseInline(src: string): Inline[] {
  const out: Inline[] = []
  let last = 0
  for (const m of src.matchAll(TOKEN)) {
    const i = m.index ?? 0
    if (i > last) out.push({ k: 'text', v: src.slice(last, i) })
    if (m[1] !== undefined) out.push({ k: 'b', v: m[1] })
    else if (m[2] !== undefined) out.push({ k: 'i', v: m[2] })
    else out.push({ k: 'a', v: m[3], href: m[4] })
    last = i + m[0].length
  }
  if (last < src.length) out.push({ k: 'text', v: src.slice(last) })
  return out
}

/** Strip inline markup to plain text. */
export function plain(src: string): string {
  return parseInline(src).map((p) => p.v).join('')
}

export function slugify(s: string): string {
  return plain(s)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function wordCount(s: string): number {
  const m = plain(s).match(/[\p{L}\p{N}’']+/gu)
  return m ? m.length : 0
}

/** Only allow http(s) and mailto links out of content. */
export function safeHref(href: string): string | null {
  try {
    const u = new URL(href, 'https://example.invalid')
    return ['http:', 'https:', 'mailto:'].includes(u.protocol) && !href.startsWith('/') ? href : null
  } catch {
    return null
  }
}
