import Layout from '../components/Layout'
import PageHero from '../components/PageHero'
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { renderInline, renderMarkdown } from '../lib/marks'

export default function Now({ content, frontmatter, introHtml }) {
  return (
    <Layout title={frontmatter.page_title}>
      <div className="max-w-3xl mx-auto">
        <PageHero
          title={frontmatter.h1_title}
          introHtml={introHtml}
        />
        <div 
          className="prose prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </div>
    </Layout>
  )
}

export async function getStaticProps() {
  const markdownWithMeta = fs.readFileSync(path.join('content', 'now.md'), 'utf-8')
  const { data: frontmatter, content } = matter(markdownWithMeta)
  const htmlContent = renderMarkdown(content)
  const introHtml = renderInline(frontmatter.intro)

  return {
    props: {
      frontmatter,
      content: htmlContent,
      introHtml,
    }
  }
} 