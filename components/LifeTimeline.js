function NoteArrow() {
  return (
    <svg className="life-note-arrow" viewBox="0 0 64 20" aria-hidden="true">
      <path d="M1 12C16 4 34 3 52 9" />
      <path d="M45 5c3 2 6 4 8 5-3 1-6 3-9 5" />
    </svg>
  )
}

export default function LifeTimeline({ items }) {
  if (!items?.length) return null

  return (
    <section className="life-timeline" aria-labelledby="life-timeline-heading">
      <h2 id="life-timeline-heading">My life at a glance</h2>
      <ol>
        {items.map((item) => (
          <li key={`${item.year}-${item.title}`} className="life-entry">
            <div className="life-note">
              {item.note ? (
                <>
                  <span>{item.note}</span>
                  <NoteArrow />
                </>
              ) : null}
            </div>
            <time className="life-year" dateTime={item.year}>{item.year}</time>
            <div className="life-copy">
              {item.href ? (
                <a className="life-title" href={item.href} target="_blank" rel="noopener noreferrer">
                  {item.title}
                </a>
              ) : (
                <p className="life-title">{item.title}</p>
              )}
              {item.detail ? <p className="life-detail">{item.detail}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
