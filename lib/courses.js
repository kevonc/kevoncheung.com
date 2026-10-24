import course from '../content/courses/build-in-public-mastery.json'

const courses = [course]

export function getCourses() {
  return courses.map((item) => ({
    slug: item.slug,
    title: item.title,
    description: item.description,
    image: item.image,
    lessonCount: flattenLessons(item).length,
    firstLessonSlug: item.modules[0]?.lessons[0]?.slug || null,
  }))
}

export function getCourse(slug) {
  return courses.find((item) => item.slug === slug) || null
}

export function flattenLessons(item) {
  return item.modules.flatMap((module) =>
    module.lessons.map((lesson) => ({
      ...lesson,
      moduleSlug: module.slug,
      moduleTitle: module.title,
    }))
  )
}

export function getLesson(item, lessonSlug) {
  const lessons = flattenLessons(item)
  const index = lessons.findIndex((lesson) => lesson.slug === lessonSlug)
  if (index === -1) return null

  return {
    lesson: lessons[index],
    lessons,
    previous: lessons[index - 1] || null,
    next: lessons[index + 1] || null,
  }
}
