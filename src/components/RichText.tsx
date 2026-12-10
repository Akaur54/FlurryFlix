import { Fragment } from 'react'
import { parseInline, safeHref } from '../lib/text'

export function RichText({ src }: { src: string }) {
  return (
    <>
      {parseInline(src).map((p, i) => {
        if (p.k === 'b') return <strong key={i}>{p.v}</strong>
        if (p.k === 'i') return <em key={i}>{p.v}</em>
        if (p.k === 'a') {
          const href = safeHref(p.href)
          return href ? (
            <a key={i} href={href} target="_blank" rel="noopener noreferrer">
              {p.v}
            </a>
          ) : (
            <Fragment key={i}>{p.v}</Fragment>
          )
        }
        return <Fragment key={i}>{p.v}</Fragment>
      })}
    </>
  )
}
