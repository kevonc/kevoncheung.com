import Link from 'next/link'
import { useEffect, useState } from 'react'
import { renderMarkdown } from '../lib/marks'
import {
  readCourseProgress,
  rememberLesson,
  setHideDone,
  setLessonDone,
  subscribeCourseProgress,
} from '../lib/course-progress'

function lessonHref(courseSlug, lessonSlug) {
  return `/courses/${courseSlug}/${lessonSlug}`
}

function doneCountLabel(count, hidden) {
  const noun = count === 1 ? 'lesson' : 'lessons'
  return hidden ? `${count} ${noun} hidden` : `${count} ${noun} marked done`
}

function useCourseProgress(courseSlug) {
  const [progress, setProgress] = useState({ last: null, done: [], hideDone: false })

  useEffect(() => {
    setProgress(readCourseProgress(courseSlug))
    return subscribeCourseProgress(courseSlug, setProgress)
  }, [courseSlug])

  return progress
}

function LessonList({ course, lesson, done, hideDone }) {
  const doneSet = new Set(done)
  const modules = course.modules
    .map((module) => ({
      ...module,
      lessons: module.lessons.filter((item) => !(hideDone && doneSet.has(item.slug))),
    }))
    .filter((module) => module.lessons.length > 0)

  return (
    <>
      {done.length > 0 && (
        <div className="course-panel-tools">
          <button
            type="button"
            className={`course-hide-done${hideDone ? ' is-on' : ''}`}
            role="switch"
            aria-checked={hideDone}
            onClick={() => setHideDone(course.slug, !hideDone)}
          >
            <span className="course-hide-copy">
              <span>Hide done lessons</span>
              <span className="course-hide-count">
                {doneCountLabel(done.length, hideDone)}
              </span>
            </span>
            <span className="course-switch" aria-hidden="true" />
          </button>
        </div>
      )}
      {modules.map((module) => (
        <div key={module.slug}>
          <p className="course-panel-module">{module.title}</p>
          <ol className="article-panel-list">
            {module.lessons.map((item) => {
              const current = lesson?.slug === item.slug
              const isDone = doneSet.has(item.slug)
              return (
                <li key={item.slug}>
                  <Link
                    href={lessonHref(course.slug, item.slug)}
                    className={`article-panel-link${current ? ' is-active' : ''}${isDone ? ' is-done' : ''}`}
                    aria-current={current ? 'page' : undefined}
                  >
                    <span className="lesson-row-title">
                      {isDone && (
                        <svg className="lesson-check" viewBox="0 0 16 16" aria-hidden="true">
                          <path d="M3.2 8.4 6.4 11.6 12.8 4.6" />
                        </svg>
                      )}
                      <span>{item.title}</span>
                    </span>
                    <span className="lesson-meta">{isDone ? 'Done' : `Lesson ${item.episode}`}</span>
                  </Link>
                </li>
              )
            })}
          </ol>
        </div>
      ))}
      {hideDone && modules.length === 0 && (
        <p className="course-panel-empty">All lessons are marked done.</p>
      )}
    </>
  )
}

export function CourseModulePanel({ course, lesson }) {
  const { done, hideDone } = useCourseProgress(course.slug)

  useEffect(() => {
    const active = document.querySelector('.article-panel .article-panel-link.is-active')
    const panel = active?.closest('.article-panel')
    if (!active || !panel) return

    const top = active.offsetTop
    const bottom = top + active.offsetHeight
    if (top < panel.scrollTop + 80 || bottom > panel.scrollTop + panel.clientHeight) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      panel.scrollTo({
        top: Math.max(0, top - panel.clientHeight / 3),
        behavior: reduceMotion ? 'auto' : 'smooth',
      })
    }
  }, [lesson?.slug])

  return (
    <>
      <aside className="article-panel" aria-label={`${course.title} lessons`}>
        <div className="article-panel-heading">
          <Link href="/courses">Course</Link>
          <Link
            href={`/courses/${course.slug}`}
            className="course-panel-title"
            aria-current={lesson ? undefined : 'page'}
          >
            {course.title}
          </Link>
        </div>
        <LessonList course={course} lesson={lesson} done={done} hideDone={hideDone} />
      </aside>

      <details
        className="article-dropdown"
        onClick={(event) => {
          if (event.target.closest('a')) event.currentTarget.open = false
        }}
      >
        <summary>
          <span>Lessons in {course.title}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
          </svg>
        </summary>
        <div className="article-dropdown-content">
          <LessonList course={course} lesson={lesson} done={done} hideDone={hideDone} />
        </div>
      </details>
    </>
  )
}

function LessonNav({ course, lesson, next, isDone }) {
  return (
    <div className="course-lesson-nav">
      <div className="course-done-actions">
        {isDone ? (
          <div className="course-done-split">
            <span className="course-done-split-status">Lesson done</span>
            <button
              type="button"
              className="course-done-split-undo"
              onClick={() => setLessonDone(course.slug, lesson.slug, false)}
            >
              Undo
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="course-nav-button"
            onClick={() => setLessonDone(course.slug, lesson.slug, true)}
          >
            Mark lesson done
          </button>
        )}
      </div>
      {next && (
        <Link href={lessonHref(course.slug, next.slug)} className="course-nav-button course-nav-button-next">
          Next
        </Link>
      )}
    </div>
  )
}

export default function CoursePlayer({ course, lesson, next }) {
  const { done } = useCourseProgress(course.slug)
  const isDone = done.includes(lesson.slug)

  useEffect(() => {
    rememberLesson(course.slug, lesson.slug)
  }, [course.slug, lesson.slug])

  const notes = lesson.notes?.trim()

  return (
    <div className="course-main">
      <p className="course-module-label">{lesson.moduleTitle}</p>
      <h1 className="course-lesson-title">{lesson.title}</h1>

      <div className="course-video">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${lesson.youtubeId}`}
          title={lesson.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>

      <LessonNav course={course} lesson={lesson} next={next} isDone={isDone} />

      {notes && (
        <section className="course-notes" aria-labelledby="course-notes-heading">
          <h2 id="course-notes-heading">Read this lesson</h2>
          <div
            className="course-notes-body prose"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(notes) }}
          />
          <LessonNav course={course} lesson={lesson} next={next} isDone={isDone} />
        </section>
      )}
    </div>
  )
}
