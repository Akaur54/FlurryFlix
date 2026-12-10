/** localStorage that never throws (private mode, quota, disabled storage). */
export function readJSON<T>(key: string, fallback: T, store: Storage | undefined = globalThis.localStorage): T {
  try {
    const raw = store?.getItem(key)
    return raw == null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function writeJSON(key: string, value: unknown, store: Storage | undefined = globalThis.localStorage): boolean {
  try {
    store?.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
