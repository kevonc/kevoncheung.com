import Layout from '../components/Layout'
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { renderInline, renderMarkdown } from '../lib/marks'

export default function ParentingPlaybook({ content, frontmatter, introHtml }) {
  return (
    <Layout title={frontmatter.page_title} metaDescription={frontmatter.meta_description}>
      <div className="max-w-3xl mx-auto">
        <header className="articles-hero">
          <h1>{frontmatter.h1_title}</h1>
          <p
            className="articles-intro"
            dangerouslySetInnerHTML={{ __html: introHtml }}
          />
        </header>
        <div 
          className="prose prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </div>
    </Layout>
  )
}

export async function getStaticProps() {
  const markdownWithMeta = fs.readFileSync(path.join('content', 'parenting-playbook.md'), 'utf-8')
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
