import type { ReactNode } from 'react'

interface DetailMissingProps {
  eyebrow: string
  title: string
  body: string
  children: ReactNode
}

/** Friendly in-page message for an unknown door slug or case-file id. */
export function DetailMissing({ eyebrow, title, body, children }: DetailMissingProps) {
  return (
    <section className="detail-missing" aria-labelledby="detail-missing-title">
      <div className="container">
        <p className="detail-missing__eyebrow">
          <span className="detail-missing__dot" aria-hidden="true" />
          {eyebrow}
        </p>
        <h1 id="detail-missing-title" className="detail-missing__title">
          {title}
        </h1>
        <p className="detail-missing__body">{body}</p>
        <div className="detail-missing__links">{children}</div>
      </div>
    </section>
  )
}
