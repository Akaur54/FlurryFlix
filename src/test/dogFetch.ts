/** A fake Dog CEO API. `fail` makes every request return HTTP 500. */
export function dogFetch({ fail = false, delay = 0 }: { fail?: boolean; delay?: number } = {}) {
  let n = 0
  return async (input: RequestInfo | URL): Promise<Response> => {
    if (delay) await new Promise((r) => setTimeout(r, delay))
    const url = String(input)
    if (fail) return new Response('nope', { status: 500 })
    const img = (b: string) => `https://images.dog.ceo/breeds/${b.replace('/', '-')}/photo_${++n}.jpg`
    let message: unknown
    if (url.endsWith('/breeds/list/all')) message = { pug: [], retriever: ['golden', 'curly'], german: ['shepherd'], husky: [] }
    else {
      const m = url.match(/\/breed\/(.+?)\/images\/random(?:\/(\d+))?$/)
      if (!m) return new Response('not found', { status: 404 })
      message = m[2] ? Array.from({ length: Number(m[2]) }, () => img(m[1])) : img(m[1])
    }
    return new Response(JSON.stringify({ status: 'success', message }), { status: 200, headers: { 'Content-Type': 'application/json' } })
  }
}
