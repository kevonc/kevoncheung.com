export function ScribbleTitle({ children }) {
  return (
    <span className="page-hero-title">
      {children}
      <svg className="mark-scribble" viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true">
        <path d="M1 6.2C18 2.4 34 9 58 5.6s36 3.2 44-0.4 10 2.6 16-0.8" />
      </svg>
    </span>
  )
}

export default function PageHero({ title, intro, introHtml, children }) {
  return (
    <header className="page-hero">
      <h1>
        <ScribbleTitle>{title}</ScribbleTitle>
      </h1>
      {introHtml ? (
        <p className="page-hero-intro" dangerouslySetInnerHTML={{ __html: introHtml }} />
      ) : intro ? (
        <p className="page-hero-intro">{intro}</p>
      ) : null}
      {children}
    </header>
  )
}
