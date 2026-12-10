import { useEffect, useRef, useState } from 'react'
import { breedImage } from '../lib/dogApi'
import { breedName } from '../lib/dogApi'
import { Paw } from './Icons'

interface Props {
  breed: string
  alt?: string
  className?: string
  /** Fetch immediately instead of waiting until the photo scrolls into view */
  eager?: boolean
  /** Use this exact photo URL instead of asking the API */
  src?: string
}

/** A breed photo from the Dog CEO API with a drawn fallback, so a slow or blocked API never leaves a hole. */
export function DogPhoto({ breed, alt, className = '', eager = false, src }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(eager || !!src)
  const [url, setUrl] = useState<string | null>(src ?? null)
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (visible || !ref.current) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true)
          io.disconnect()
        }
      },
      { rootMargin: '300px' },
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [visible])

  useEffect(() => {
    if (!visible || src) return
    let live = true
    breedImage(breed).then(
      (u) => live && setUrl(u),
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [visible, breed, src])

  const label = alt ?? `${breedName(breed)} photo`
  const showImg = url && !failed

  return (
    <div ref={ref} className={`photo ${loaded ? 'is-loaded' : ''} ${className}`} data-breed={breed}>
      {showImg ? (
        <img src={url} alt={label} loading={eager ? 'eager' : 'lazy'} decoding="async" onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
      ) : (
        <div className="photo__fallback" role={failed ? 'img' : undefined} aria-label={failed ? label : undefined}>
          <Paw width={40} height={40} />
          {failed && <span>{breedName(breed)}</span>}
        </div>
      )}
    </div>
  )
}
