const storageKey = (courseSlug) => `course-progress:${courseSlug}`
const changeEvent = 'course-progress-change'

function emptyProgress() {
  return { last: null, done: [], hideDone: false }
}

export function readCourseProgress(courseSlug) {
  if (typeof window === 'undefined') return emptyProgress()

  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey(courseSlug)) || '{}')
    const done = Array.isArray(saved.done) ? saved.done : []
    return {
      last: saved.last || null,
      done,
      hideDone: done.length > 0 && Boolean(saved.hideDone),
    }
  } catch {
    return emptyProgress()
  }
}

function writeProgress(courseSlug, progress) {
  window.localStorage.setItem(storageKey(courseSlug), JSON.stringify(progress))
  window.dispatchEvent(new CustomEvent(changeEvent, { detail: courseSlug }))
}

export function rememberLesson(courseSlug, lessonSlug) {
  const progress = readCourseProgress(courseSlug)
  writeProgress(courseSlug, { ...progress, last: lessonSlug })
  return { ...progress, last: lessonSlug }
}

export function setLessonDone(courseSlug, lessonSlug, done) {
  const progress = readCourseProgress(courseSlug)
  const nextDone = done
    ? [...new Set([...progress.done, lessonSlug])]
    : progress.done.filter((slug) => slug !== lessonSlug)

  const next = {
    ...progress,
    done: nextDone,
    hideDone: nextDone.length > 0 && progress.hideDone,
  }
  writeProgress(courseSlug, next)
  return next
}

export function setHideDone(courseSlug, hideDone) {
  const progress = readCourseProgress(courseSlug)
  const next = { ...progress, hideDone: progress.done.length > 0 && hideDone }
  writeProgress(courseSlug, next)
  return next
}

export function subscribeCourseProgress(courseSlug, onChange) {
  const notify = (event) => {
    if (event?.detail && event.detail !== courseSlug) return
    onChange(readCourseProgress(courseSlug))
  }

  window.addEventListener(changeEvent, notify)
  window.addEventListener('storage', notify)
  return () => {
    window.removeEventListener(changeEvent, notify)
    window.removeEventListener('storage', notify)
  }
}
