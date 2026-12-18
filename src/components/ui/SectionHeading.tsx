interface SectionHeadingProps {
  id: string
  eyebrow: string
  titleLead: string
  titleAccent: string
  intro: string
}

export function SectionHeading({ id, eyebrow, titleLead, titleAccent, intro }: SectionHeadingProps) {
  return (
    <header className="section-heading">
      <p className="section-heading__eyebrow">
        <span className="section-heading__dot" aria-hidden="true" />
        {eyebrow}
      </p>
      <div className="section-heading__row">
        <h2 id={id} className="section-heading__title">
          <span className="section-heading__line">{titleLead}</span>{' '}
          <span className="section-heading__line section-heading__line--accent">
            {titleAccent}
          </span>
        </h2>
        <p className="section-heading__lede">{intro}</p>
      </div>
    </header>
  )
}
