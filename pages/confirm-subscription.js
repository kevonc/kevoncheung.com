import { useEffect, useState } from 'react'
import Head from 'next/head'

function confirmationUrl(nonce) {
  const url = localStorage.getItem(`kit-confirm:${nonce}`)
  if (!url) return null

  try {
    const parsed = new URL(url)
    const host = parsed.hostname
    const allowed = host === 'kit.com' || host.endsWith('.kit.com') || host === 'convertkit.com' || host.endsWith('.convertkit.com')
    if (parsed.protocol !== 'https:' || !allowed) return null
  } catch {
    return null
  }

  localStorage.removeItem(`kit-confirm:${nonce}`)
  return url
}

export default function ConfirmSubscription() {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const nonce = new URLSearchParams(window.location.search).get('nonce')
    if (!nonce) {
      setFailed(true)
      return
    }

    const key = `kit-confirm:${nonce}`
    const go = () => {
      const url = confirmationUrl(nonce)
      if (!url) return false
      window.location.replace(url)
      return true
    }

    if (go()) return

    const onStorage = (event) => {
      if (event.key === key) go()
    }
    window.addEventListener('storage', onStorage)
    const timer = window.setInterval(() => {
      if (go()) window.clearInterval(timer)
    }, 200)
    const timeout = window.setTimeout(() => {
      window.clearInterval(timer)
      setFailed(true)
    }, 20000)

    return () => {
      window.removeEventListener('storage', onStorage)
      window.clearInterval(timer)
      window.clearTimeout(timeout)
    }
  }, [])

  return (
    <>
      <Head>
        <title>Confirming subscription</title>
        <meta name="robots" content="noindex" />
      </Head>
      <main className="flex min-h-screen items-center justify-center px-6">
        <p className="text-lg">
          {failed
            ? 'This confirmation page expired. Go back and try subscribing again.'
            : 'Confirming your subscription…'}
        </p>
      </main>
    </>
  )
}
