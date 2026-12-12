import { useState } from 'react'

const KIT_FORM_ID = '10090961'

export default function SubscribeBox({ className = '' }) {
  const [subscribeStatus, setSubscribeStatus] = useState('idle')
  const [subscribeMessage, setSubscribeMessage] = useState('')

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
    <div className={`subscribe-box ${className}`}>
      <div className="subscribe-box-inner">
        <div className="subscribe-author">
          <img
            src="/images/kevon.png"
            alt=""
            className="subscribe-avatar"
          />
          <p className="subscribe-name">
            <svg className="subscribe-arrow" viewBox="0 0 36 18" aria-hidden="true">
              <path d="M33.5 8.2C22 7.2 14.5 10.4 5.8 9.1" />
              <path d="M11.2 4.4 5.2 9.1l6.4 5.2" />
            </svg>
            Words by Kevon Cheung
          </p>
        </div>
        <h2>Join 3,000+ readers to hear from me</h2>
        <p className="subscribe-copy">You'll get my <em>latest ideas and learnings</em> directly in your inbox.</p>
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
  )
}
