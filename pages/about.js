import Layout from '../components/Layout'
import PageHero from '../components/PageHero'
import LifeTimeline from '../components/LifeTimeline'
import Appearances from '../components/Appearances'
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { renderInline, renderMarkdown } from '../lib/marks'

export default function About({ content, frontmatter, introHtml }) {
  return (
    <Layout title={frontmatter.page_title}>
      <div className="max-w-3xl mx-auto">
        <PageHero
          title={frontmatter.h1_title}
          introHtml={introHtml}
        />
        <LifeTimeline items={frontmatter.timeline} />
        <div 
          className="prose prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: content }}
        />

        <Appearances appearances={frontmatter.appearances} />
        
        <div className="prose prose-lg max-w-none mt-16">
          <h2>📩 Contact</h2>
          <p>If you want to reach out to me, you can write to kevon.cheung@gmail.com.</p>
        </div>
      </div>
    </Layout>
  )
}

export async function getStaticProps() {
  const markdownWithMeta = fs.readFileSync(path.join('content', 'about.md'), 'utf-8')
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