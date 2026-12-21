import { ArrowUp } from 'lucide-react'
import { portfolio, socialLinks } from '../config'
import { getLenis } from '../hooks/useSmoothScroll'

/** Home footer: name, the same contact links, a back-to-top link and the year. */
export function SiteFooter() {
  const { name, email, footer } = portfolio
  const year = new Date().getFullYear()
  const hasEmail = email.length > 0

  const backToTop = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = getLenis()
    if (lenis) {
      lenis.scrollTo(0, { immediate: reduceMotion, force: true, duration: 1.05 })
    } else {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
    }
  }

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__inner">
          <div className="site-footer__brand">
            <p className="site-footer__name">{name}</p>
            <p className="site-footer__meta">
              © {year} {name}
            </p>
          </div>

          <nav className="site-footer__links" aria-label={footer.navLabel}>
            {hasEmail ? (
              <a className="site-footer__link" href={`mailto:${email}`}>
                Email
              </a>
            ) : null}
            {socialLinks.map((link) => (
              <a
                key={link.label}
                className="site-footer__link"
                href={link.url}
                target="_blank"
                rel="noreferrer noopener"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <button type="button" className="site-footer__top" onClick={backToTop}>
            <span>{footer.backToTop}</span>
            <span className="site-footer__top-icon" aria-hidden="true">
              <ArrowUp size={15} strokeWidth={1.9} />
            </span>
          </button>
        </div>
      </div>
    </footer>
  )
}
