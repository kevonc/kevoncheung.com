import Layout from '../../../components/Layout'
import CoursePlayer, { CourseModulePanel } from '../../../components/CoursePlayer'
import { getCourse, getCourses, getLesson } from '../../../lib/courses'

export default function CourseLesson({ course, lesson, next }) {
  return (
    <Layout
      title={lesson.title}
      metaDescription={course.description}
      sidePanel={<CourseModulePanel course={course} lesson={lesson} />}
    >
      <CoursePlayer course={course} lesson={lesson} next={next} />
    </Layout>
  )
}

export async function getStaticPaths() {
  const paths = getCourses().flatMap((summary) => {
    const course = getCourse(summary.slug)
    return course.modules.flatMap((module) =>
      module.lessons.map((lesson) => ({
        params: { course: course.slug, lesson: lesson.slug },
      }))
    )
  })

  return { paths, fallback: false }
}

export async function getStaticProps({ params }) {
  const course = getCourse(params.course)
  const positioned = course && getLesson(course, params.lesson)
  if (!positioned) return { notFound: true }

  return {
    props: {
      course,
      lesson: positioned.lesson,
      next: positioned.next,
    },
  }
}
