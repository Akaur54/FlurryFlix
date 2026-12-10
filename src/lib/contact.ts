export interface ContactForm {
  name: string
  email: string
  topic: string
  message: string
}

export type Errors = Partial<Record<keyof ContactForm, string>>

export const TOPICS = ['Article idea', 'Correction', 'Partnership', 'Something else'] as const
export const MESSAGE_MIN = 20
export const MESSAGE_MAX = 2000

/** Where messages go. Override at build time with VITE_CONTACT_EMAIL. */
export const CONTACT_EMAIL: string = import.meta.env.VITE_CONTACT_EMAIL || 'amanpreetkaur42756@gmail.com'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validate(f: ContactForm): Errors {
  const e: Errors = {}
  if (f.name.trim().length < 2) e.name = 'Please enter your name.'
  if (!EMAIL.test(f.email.trim())) e.email = 'Enter an email like name@example.com.'
  if (!(TOPICS as readonly string[]).includes(f.topic)) e.topic = 'Pick a topic.'
  const len = f.message.trim().length
  if (len < MESSAGE_MIN) e.message = `Tell us a little more (at least ${MESSAGE_MIN} characters).`
  else if (len > MESSAGE_MAX) e.message = `Please keep it under ${MESSAGE_MAX} characters.`
  return e
}

export function mailtoHref(f: ContactForm, to = CONTACT_EMAIL): string {
  const subject = `[FurryFlix] ${f.topic}: ${f.name.trim()}`
  const body = `${f.message.trim()}\n\n—\n${f.name.trim()} <${f.email.trim()}>`
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
