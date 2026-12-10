import { marked } from 'marked'

const scribble = '<svg class="mark-scribble" viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true"><path d="M1 6.2C18 2.4 34 9 58 5.6s36 3.2 44-0.4 10 2.6 16-0.8"/></svg>'

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function applyMarks(markdown) {
  if (!markdown) return ''

  return markdown
    .replace(/\[\[note:([^|\]]+)\|([\s\S]+?)\]\]/g, (_, note, text) => (
      `<span class="mark-with-note"><span class="mark mark-line">${escapeHtml(text)}${scribble}</span><span class="mark-note-label">${escapeHtml(note.trim())}</span></span>`
    ))
    .replace(/\[\[circle:([\s\S]+?)\]\]/g, (_, text) => (
      `<span class="mark mark-circle">${escapeHtml(text)}</span>`
    ))
    .replace(/\[\[line:([\s\S]+?)\]\]/g, (_, text) => (
      `<span class="mark mark-line">${escapeHtml(text)}${scribble}</span>`
    ))
    .replace(/\[\[mark:([\s\S]+?)\]\]/g, (_, text) => (
      `<span class="mark mark-highlight">${escapeHtml(text)}</span>`
    ))
}

export function renderMarkdown(content) {
  return marked(applyMarks(content))
}

export function renderInline(content) {
  return marked.parseInline(applyMarks(content))
}
