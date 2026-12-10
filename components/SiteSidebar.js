import Link from 'next/link'
import { useRouter } from 'next/router'

const topics = [
  { title: 'Boarding Schools', slug: 'boarding-schools' },
  { title: 'Entrepreneurship', slug: 'entrepreneurship' },
  { title: 'Life Lessons', slug: 'life-lessons' },
  { title: 'Family', slug: 'family' },
]

function Icon({ type }) {
  const paths = {
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    now: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    work: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V4h8v3M3 12h18" /></>,
    articles: <><path d="M5 3h11l3 3v15H5z" /><path d="M8 9h8M8 13h8M8 17h5" /></>,
    pen: <><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /><path d="m15 5 4 4" /></>,
    course: <><path d="M4 6h16v12H4z" /><path d="m10 9 5 3-5 3z" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></>,
  }

  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" aria-hidden="true">
      {paths[type] || <><circle cx="12" cy="12" r="9" /><path d="M8 12h8" /></>}
    </svg>
  )
}

function BorderSnake() {
  return (
    <svg className="sidebar-snake" aria-hidden="true">
      <rect className="sidebar-snake-tail" pathLength="100" />
      <rect className="sidebar-snake-body" pathLength="100" />
      <rect className="sidebar-snake-head" pathLength="100" />
    </svg>
  )
}

function NavLink({ href, icon, children, external = false, onNavigate }) {
  const router = useRouter()
  const active = href === '/' ? router.pathname === '/' : router.asPath.startsWith(href)
  const className = `sidebar-link${active ? ' is-active' : ''}`
  const content = <><BorderSnake /><Icon type={icon} /><span>{children}</span></>

  if (external) {
    return <a href={href} className={className} target="_blank" rel="noopener noreferrer">{content}</a>
  }

  return <Link href={href} className={className} onClick={onNavigate}>{content}</Link>
}

export default function SiteSidebar({ isOpen, onClose, activeTopicSlug }) {
  const router = useRouter()

  return (
    <>
      <aside className={`site-sidebar${isOpen ? ' is-open' : ''}`}>
        <div className="sidebar-brand-row">
          <Link href="/" className="sidebar-brand" onClick={onClose}>
            Kevon Cheung
          </Link>
          <button className="sidebar-close" onClick={onClose} aria-label="Close menu">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="sidebar-group">
            <NavLink href="/" icon="home" onNavigate={onClose}>Home</NavLink>
            <NavLink href="/about" icon="user" onNavigate={onClose}>About</NavLink>
            <NavLink href="/now" icon="now" onNavigate={onClose}>Now</NavLink>
          </div>

          <div className="sidebar-group">
            <p className="sidebar-label">Articles</p>
            <NavLink href="/articles" icon="articles" onNavigate={onClose}>All Articles</NavLink>
            {topics.map((topic) => {
              const active = activeTopicSlug === topic.slug || router.asPath.startsWith(`/topic/${topic.slug}`)
              return (
                <Link
                  key={topic.slug}
                  href={`/topic/${topic.slug}`}
                  className={`sidebar-topic${active ? ' is-active' : ''}`}
                  onClick={onClose}
                >
                  <BorderSnake />
                  <span className="sidebar-topic-mark" />
                  {topic.title}
                </Link>
              )
            })}
          </div>

          <div className="sidebar-group">
            <p className="sidebar-label">Resources</p>
            <NavLink href="https://publiclab.kit.com/5d4ee839e8" icon="pen" external>Newsletter</NavLink>
            <NavLink href="/courses" icon="course" onNavigate={onClose}>Courses</NavLink>
            <NavLink href="/parenting-playbook" icon="book" onNavigate={onClose}>Parenting Playbook</NavLink>
          </div>
        </nav>
      </aside>
      <button
        className={`sidebar-backdrop${isOpen ? ' is-visible' : ''}`}
        onClick={onClose}
        aria-label="Close menu"
        tabIndex={isOpen ? 0 : -1}
      />
    </>
  )
}
