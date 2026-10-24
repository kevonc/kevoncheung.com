import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import SocialLinks from '../components/SocialLinks'
import Link from 'next/link'
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { marked } from 'marked'
import { getPosts, getTopics } from '../lib/articles'

const KIT_FORM_ID = '10090961'

export default function Home({ posts, topics, projects, homeContent, homeTitle }) {
  const getTopicName = (topicSlug) => {
    const topic = topics.find(t => t.slug === topicSlug?.toLowerCase().replace(/\s+/g, '-'))
    return topic?.title || topicSlug
  }

  const [subscribeStatus, setSubscribeStatus] = useState('idle')
  const [subscribeMessage, setSubscribeMessage] = useState('')

  useEffect(() => {
    const senjaScript = document.createElement('script')
    senjaScript.src = 'https://widget.senja.io/widget/34da712b-077a-4a62-8332-fb04f41dfe74/platform.js'
    senjaScript.async = true
    document.body.appendChild(senjaScript)

    return () => {
      document.body.removeChild(senjaScript)
    }
  }, [])

  async function handleSubscribe(event) {
    event.preventDefault()
    const form = event.currentTarget
    const email = new FormData(form).get('email_address')
    setSubscribeStatus('submitting')
    setSubscribeMessage('')

    // Open during the click. This tab waits, then sends itself to Kit.
    // Sending a blank tab to Kit after the request returns gets blocked, so the signup never finishes.
    const nonce = crypto.randomUUID()
    const storageKey = `kit-confirm:${nonce}`
    const confirmationTab = window.open(`/confirm-subscription?nonce=${encodeURIComponent(nonce)}`, '_blank')

    try {
      const response = await fetch(`https://app.kit.com/forms/${KIT_FORM_ID}/subscriptions`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email_address: email }),
      })
      const data = await response.json()

      if (!response.ok || data.status === 'failed') {
        confirmationTab?.close()
        localStorage.removeItem(storageKey)
        setSubscribeStatus('error')
        setSubscribeMessage(data.errors?.messages?.[0] || 'Something went wrong. Please try again.')
        return
      }

      if (data.status === 'quarantined' && data.url) {
        let handedOff = false
        let tabOpen = false
        try {
          tabOpen = Boolean(confirmationTab && !confirmationTab.closed)
        } catch {}
        if (tabOpen) {
          try {
            localStorage.setItem(storageKey, data.url)
            handedOff = true
          } catch {}
        }
        if (!handedOff) {
          confirmationTab?.close()
          localStorage.removeItem(storageKey)
          window.location.assign(data.url)
          return
        }
      } else {
        confirmationTab?.close()
        localStorage.removeItem(storageKey)
      }

      form.reset()
      setSubscribeStatus('success')
      setSubscribeMessage('Success! Now check your email to confirm your subscription.')
    } catch {
      confirmationTab?.close()
      localStorage.removeItem(storageKey)
      setSubscribeStatus('error')
      setSubscribeMessage('Something went wrong. Please try again.')
    }
  }

  return (
    <Layout title="Home">
      <div className="max-w-3xl mx-auto">
        {/* Hero Section */}
        <div className="flex flex-col xl:flex-row xl:gap-12 xl:-mx-24 items-start justify-between mb-24">
          <div className="flex-1 max-w-2xl">
            <h1 className="text-4xl mb-6">{homeTitle}</h1>
            <div className="float-right mb-2 ml-4 w-[12rem] aspect-[2/3] overflow-hidden rounded-2xl xl:hidden">
              <img
                src="/images/kevon-home.jpg"
                alt="Kevon Cheung"
                className="h-full w-full object-cover"
              />
            </div>
            <div 
              className="space-y-6 text-lg prose"
              dangerouslySetInnerHTML={{ __html: homeContent }}
            />
            <SocialLinks className="clear-both xl:clear-none" />
          </div>

          <div className="hidden w-full max-w-[640px] mx-auto mt-10 aspect-[4/3] rounded-2xl overflow-hidden shrink-0 xl:block xl:w-[340px] xl:mx-0 xl:mt-0 xl:aspect-[3/4]">
            <img 
              src="/images/kevon-home.jpg" 
              alt="Kevon Cheung" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Subscription Section */}
        <div className="bg-[#16423c] rounded-xl -mx-0.6 sm:-mx-6 md:-mx-8 lg:-mx-16 xl:-mx-24 2xl:-mx-32 px-6 sm:px-8 md:px-10 lg:px-16 xl:px-24 2xl:px-32 py-16 mb-24">
          <div className="max-w-3xl mx-auto text-white">
            <h2 className="text-white mt-0 mb-4">Subscribe to bounce ideas with me</h2>
            <p className="text-lg mb-2">You'll get my <span className="italic">latest ideas, learnings, and even frustrations</span> directly in your inbox. I love connecting over email too.</p>
            {subscribeStatus === 'success' ? (
              <p className="subscribe-message" role="status">{subscribeMessage}</p>
            ) : (
              <form className="subscribe-form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  name="email_address"
                  placeholder="Email Address"
                  aria-label="Email Address"
                  required
                  disabled={subscribeStatus === 'submitting'}
                />
                <button type="submit" disabled={subscribeStatus === 'submitting'}>
                  {subscribeStatus === 'submitting' ? 'Subscribing…' : 'Subscribe'}
                </button>
                {subscribeStatus === 'error' && (
                  <p className="subscribe-message is-error" role="alert">{subscribeMessage}</p>
                )}
              </form>
            )}
          </div>
        </div>

        {/* Articles Section */}
        <div className="mb-24">
          <div className="articles-list-heading">
            <h2>Latest Articles</h2>
          </div>
          <div className="articles-index">
            {posts.map((post) => (
              <Link key={post.slug} href={`/${post.slug}`} className="articles-index-row">
                <time dateTime={post.frontmatter.date}>
                  {new Date(post.frontmatter.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                  })}
                </time>
                <span className="articles-index-copy">
                  <span className="articles-index-title">{post.frontmatter.title}</span>
                  {post.frontmatter.topic && (
                    <span className="articles-index-topic">{getTopicName(post.frontmatter.topic)}</span>
                  )}
                </span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </Link>
            ))}
          </div>
        </div>

        {/* Projects Section */}
        <div>
          <div className="mb-24">
            <h2>Projects</h2>
            <div className="space-y-4">
              {projects.map((project) => (
                <article key={project.title} className="group">
                  <a href={project.link} target="_blank" rel="noopener noreferrer" className="flex flex-col md:flex-row gap-3 md:gap-6 no-underline">
                    <div className="w-full md:w-[284px] h-[160px] shrink-0 rounded-lg overflow-hidden bg-gray-100">
                      <img 
                        src={project.image} 
                        alt={project.title}
                        width={284}
                        height={160}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="flex-1 flex flex-col md:justify-center">
                      <h3 className="group-hover:text-green-700 mb-2 mt-4">
                        {project.title}
                      </h3>
                      <p className="text-gray-600">
                        {project.description}
                      </p>
                    </div>
                  </a>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* What They Say Section */}
        <div>
          <h2>What They Say</h2>
          <div 
            className="senja-embed" 
            data-id="34da712b-077a-4a62-8332-fb04f41dfe74" 
            data-mode="shadow" 
            data-lazyload="false" 
            style={{ display: 'block' }}
          />
        </div>
      </div>
    </Layout>
  )
}

export async function getStaticProps() {
  // Get home content
  const homeFile = fs.readFileSync(path.join('content', 'home.md'), 'utf-8')
  const { data: homeMatter, content: homeContent } = matter(homeFile)
  const htmlContent = marked(homeContent)

  // Get projects
  const projectsFile = fs.readFileSync(path.join('content', 'projects', '_projects.md'), 'utf-8')
  const { data: projectsData } = matter(projectsFile)
  const projects = projectsData.projects || []

  return {
    props: {
      posts: getPosts().slice(0, 5),
      topics: getTopics(),
      projects,
      homeContent: htmlContent,
      homeTitle: homeMatter.title
    }
  }
} 