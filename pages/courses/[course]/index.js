import Layout from '../../../components/Layout'
import CourseCover from '../../../components/CourseCover'
import { CourseModulePanel } from '../../../components/CoursePlayer'
import { getCourse, getCourses } from '../../../lib/courses'

export default function CourseIndex({ course }) {
  return (
    <Layout
      title={course.title}
      metaDescription={course.pitch.lede}
      sidePanel={<CourseModulePanel course={course} />}
    >
      <CourseCover course={course} />
    </Layout>
  )
}

export async function getStaticPaths() {
  return {
    paths: getCourses().map((course) => ({ params: { course: course.slug } })),
    fallback: false,
  }
}

export async function getStaticProps({ params }) {
  const course = getCourse(params.course)
  if (!course) return { notFound: true }

  return {
    props: {
      course,
    },
  }
}
