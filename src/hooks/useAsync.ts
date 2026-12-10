import { useEffect, useState } from 'react'

export type AsyncState<T> = { status: 'loading' } | { status: 'ready'; data: T } | { status: 'error'; error: Error }

/** Runs `fn` whenever `key` changes; ignores results that arrive after the key moved on. */
export function useAsync<T>(fn: () => Promise<T>, key: string): AsyncState<T> {
  const [state, setState] = useState<{ key: string; s: AsyncState<T> }>({ key, s: { status: 'loading' } })
  useEffect(() => {
    let live = true
    fn().then(
      (data) => live && setState({ key, s: { status: 'ready', data } }),
      (e: unknown) => live && setState({ key, s: { status: 'error', error: e instanceof Error ? e : new Error(String(e)) } }),
    )
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return state.key === key ? state.s : { status: 'loading' }
}
