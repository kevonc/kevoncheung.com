import Link from 'next/link'
import { flattenLessons } from '../lib/courses'

function PointList({ items }) {
  return (
    <ol className="course-cover-points">
      {items.map((item, index) => (
        <li key={item}>
          <span>{String(index + 1).padStart(2, '0')}</span>
          <p>{item}</p>
        </li>
      ))}
    </ol>
  )
}

export default function CourseCover({ course }) {
  const { pitch } = course
  const firstLesson = flattenLessons(course)[0]
  const startHref = `/courses/${course.slug}/${firstLesson.slug}`

  return (
    <article className="course-cover">
      <header className="course-cover-hero">
        <h1>{course.title}</h1>
        <p className="course-cover-lede">{pitch.lede}</p>
        <Link href={startHref} className="course-nav-button course-nav-button-next">
          Start the first lesson
        </Link>
      </header>

      <section className="course-cover-section">
        <p className="course-cover-kicker">The hard part</p>
        <h2>Showing up is exhausting</h2>
        <PointList items={pitch.pains} />
      </section>

      <section className="course-cover-section">
        <p className="course-cover-kicker">100x your leverage the easy way</p>
        <h2>What this course will help you do</h2>
        <PointList items={pitch.outcomes} />
      </section>

      <section className="course-cover-section">
        <p className="course-cover-kicker">From students</p>
        <h2>What students said</h2>
        <div className="course-quotes">
          {pitch.testimonials.map((item) => (
            <blockquote className="course-quote" key={item.name}>
              <p>{item.quote}</p>
              <footer>
                {item.image && <img src={item.image} alt="" />}
                <span className="course-quote-person">
                  <cite>{item.name}</cite>
                  <span>{item.detail}</span>
                </span>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      <div className="course-cover-end">
        <p>Watch it here, one lesson at a time.</p>
        <Link href={startHref} className="course-nav-button course-nav-button-next">
          Start the first lesson
        </Link>
      </div>
    </article>
  )
}
