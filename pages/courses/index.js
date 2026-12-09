import Link from 'next/link'
import Layout from '../../components/Layout'
import { getCourses } from '../../lib/courses'

function CourseDescription({ text }) {
  const phrase = 'now free for everyone'
  const index = text.indexOf(phrase)
  if (index === -1) return text

  return (
    <>
      {text.slice(0, index)}
      <mark className="course-highlight">{phrase}</mark>
      {text.slice(index + phrase.length)}
    </>
  )
}

function CourseCard({ course }) {
  return (
    <Link href={`/courses/${course.slug}`} className="course-card">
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
        <header className="articles-hero">
          <h1>Courses</h1>
        </header>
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
