import Link from 'next/link'
import Layout from '../../components/Layout'
import PageHero from '../../components/PageHero'
import { getCourses } from '../../lib/courses'

function Scribble() {
  return (
    <svg className="mark-scribble" viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true">
      <path d="M1 6.2C18 2.4 34 9 58 5.6s36 3.2 44-0.4 10 2.6 16-0.8" />
    </svg>
  )
}

function CourseDescription({ text }) {
  const phrase = 'now free for everyone'
  const index = text.indexOf(phrase)
  if (index === -1) return text

  return (
    <>
      {text.slice(0, index)}
      <span className="mark-with-note">
        <span className="mark mark-line">
          {phrase}
          <Scribble />
        </span>
        {text.slice(index + phrase.length)}
        <span className="mark-note-label">yes, really</span>
      </span>
    </>
  )
}

function CourseCard({ course }) {
  return (
    <Link href={`/courses/${course.slug}`} className="course-card">
      {course.image && (
        <div className="course-card-media">
          <img src={course.image} alt="" />
        </div>
      )}
      <div className="course-card-copy">
        <h2>{course.title}</h2>
        <p><CourseDescription text={course.description} /></p>
        <div className="course-card-meta">
          <span>{course.lessonCount} lessons</span>
          <span className="course-card-action">Open</span>
        </div>
      </div>
    </Link>
  )
}

export default function Courses({ courses }) {
  return (
    <Layout title="Courses" metaDescription="Courses by Kevon Cheung.">
      <div className="max-w-3xl mx-auto">
        <PageHero title="Courses" />
        <div className="course-library">
          {courses.map((course) => (
            <CourseCard key={course.slug} course={course} />
          ))}
        </div>
      </div>
    </Layout>
  )
}

export async function getStaticProps() {
  return {
    props: {
      courses: getCourses(),
    },
  }
}
