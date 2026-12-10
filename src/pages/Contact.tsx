import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { mailtoHref, MESSAGE_MAX, TOPICS, validate, type ContactForm, type Errors } from '../lib/contact'
import { readJSON, writeJSON } from '../lib/storage'

const DRAFT = 'ffx-contact-draft'
const EMPTY: ContactForm = { name: '', email: '', topic: '', message: '' }

export default function Contact({ openMail = (href: string) => { window.location.href = href } }: { openMail?: (href: string) => void }) {
  useDocumentTitle('Contact')
  const [f, setF] = useState<ContactForm>(() => ({ ...EMPTY, ...readJSON<Partial<ContactForm>>(DRAFT, {}) }))
  const [errors, setErrors] = useState<Errors>({})
  const [sent, setSent] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (!sent) writeJSON(DRAFT, f)
  }, [f, sent])

  const set = (k: keyof ContactForm) => (e: { target: { value: string } }) => {
    setF((p) => ({ ...p, [k]: e.target.value }))
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(f)
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    const href = mailtoHref(f)
    setSent(href)
    try { localStorage.removeItem(DRAFT) } catch { /* ignore */ }
    openMail(href)
  }

  if (sent) {
    return (
      <div className="wrap page narrow">
        <div className="empty" role="status">
          <h1>Your email is ready</h1>
          <p className="muted">Your mail app should have opened with the message filled in. Just press send.</p>
          <div className="row">
            <a className="btn" href={sent}>Open it again</a>
            <button type="button" className="btn btn--ghost" onClick={() => { setSent(null); setF(EMPTY) }}>Write another</button>
          </div>
        </div>
      </div>
    )
  }

  const field = (k: keyof ContactForm) => ({
    id: `c-${k}`,
    name: k,
    value: f[k],
    onChange: set(k),
    'aria-invalid': !!errors[k] || undefined,
    'aria-describedby': errors[k] ? `c-${k}-err` : undefined,
  })
  const Err = ({ k }: { k: keyof ContactForm }) => (errors[k] ? <p id={`c-${k}-err`} className="field__err">{errors[k]}</p> : null)

  return (
    <div className="wrap page narrow">
      <header className="page__head">
        <h1>Contact</h1>
        <p className="lede">Spotted a mistake, have an article idea, or want to collaborate? Write in and your mail app opens with the message ready to send.</p>
      </header>
      <form ref={formRef} className="form" noValidate onSubmit={submit}>
        <div className="form__row">
          <div className="field">
            <label htmlFor="c-name">Name</label>
            <input {...field('name')} autoComplete="name" />
            <Err k="name" />
          </div>
          <div className="field">
            <label htmlFor="c-email">Email</label>
            <input {...field('email')} type="email" autoComplete="email" inputMode="email" />
            <Err k="email" />
          </div>
        </div>
        <div className="field">
          <label htmlFor="c-topic">Topic</label>
          <select {...field('topic')}>
            <option value="">Choose one…</option>
            {TOPICS.map((t) => <option key={t}>{t}</option>)}
          </select>
          <Err k="topic" />
        </div>
        <div className="field">
          <label htmlFor="c-message">Message</label>
          <textarea {...field('message')} rows={6} maxLength={MESSAGE_MAX} />
          <p className="field__hint">{f.message.trim().length}/{MESSAGE_MAX}</p>
          <Err k="message" />
        </div>
        <button className="btn" type="submit">Write email</button>
        <p className="muted small">Drafts are kept on this device until you send. Nothing is stored on a server.</p>
      </form>
    </div>
  )
}
