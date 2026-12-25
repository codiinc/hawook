'use client'

import { useState, useEffect, useRef } from 'react'

type ConsentChoice = 'granted' | 'denied'
type StoredConsent = { analytics_storage: ConsentChoice; ts: string }

const STORAGE_KEY = 'hawook_consent_v1'
export const CONSENT_OPEN_EVENT = 'hawook:open-consent'

function applyConsent(choice: ConsentChoice) {
  if (typeof window === 'undefined') return
  const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag
  if (!gtag) return
  gtag('consent', 'update', { analytics_storage: choice })
}

function readStored(): StoredConsent | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as StoredConsent
  } catch {
    return null
  }
}

function persist(choice: ConsentChoice) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ analytics_storage: choice, ts: new Date().toISOString() })
    )
  } catch {
    // non-fatal
  }
}

export default function CookieConsent() {
  const [show, setShow] = useState(false)
  const [visible, setVisible] = useState(false)
  const firstBtnRef = useRef<HTMLButtonElement | null>(null)

  // Initial consent state + listen for footer re-open
  useEffect(() => {
    const stored = readStored()
    if (stored?.analytics_storage) {
      applyConsent(stored.analytics_storage)
    } else {
      const t = setTimeout(() => {
        setShow(true)
        requestAnimationFrame(() => setVisible(true))
      }, 300)
      return () => clearTimeout(t)
    }
  }, [])

  // Footer "Cookie preferences" click bus
  useEffect(() => {
    const open = () => {
      setShow(true)
      requestAnimationFrame(() => setVisible(true))
    }
    window.addEventListener(CONSENT_OPEN_EVENT, open)
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, open)
  }, [])

  // ESC = decline (standard pattern)
  useEffect(() => {
    if (!show) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handle('denied')
    }
    window.addEventListener('keydown', onKey)
    firstBtnRef.current?.focus()
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show])

  function handle(choice: ConsentChoice) {
    persist(choice)
    applyConsent(choice)
    setVisible(false)
    setTimeout(() => setShow(false), 180)
  }

  if (!show) return null

  return (
    <div
      role="dialog"
      aria-labelledby="hawook-consent-title"
      aria-describedby="hawook-consent-body"
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: `max(0px, env(safe-area-inset-bottom, 0px))`,
        zIndex: 60,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        padding: '0',
      }}
    >
      <div
        className="hawook-consent-card"
        style={{
          pointerEvents: 'auto',
          width: '100%',
          maxWidth: 640,
          background: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          padding: 'var(--space-5)',
          borderTop: '1px solid var(--rule)',
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(16px)',
          transition:
            'opacity var(--dur-slow) ease-out, transform var(--dur-slow) ease-out',
        }}
      >
        <p
          id="hawook-consent-title"
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-sm)',
            fontWeight: 'var(--fw-semibold)',
            color: 'var(--text-primary)',
            margin: '0 0 var(--space-2)',
          }}
        >
          Cookie preferences
        </p>
        <p
          id="hawook-consent-body"
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-sm)',
            color: 'var(--text-primary)',
            lineHeight: 'var(--lh-editorial)',
            margin: '0 0 var(--space-5)',
          }}
        >
          Hawook uses analytics cookies to understand how readers use the site. No ad tracking, no third-party sharing.{' '}
          <a
            href="/privacy"
            style={{ color: 'var(--text-brand)', textDecoration: 'underline' }}
          >
            Privacy policy
          </a>
          .
        </p>
        <div className="hawook-consent-buttons">
          <button
            ref={firstBtnRef}
            onClick={() => handle('granted')}
            style={{
              flex: '1 1 auto',
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--text-sm)',
              fontWeight: 'var(--fw-semibold)',
              color: 'var(--text-on-inverse)',
              background: 'var(--action-primary)',
              border: 'none',
              padding: '12px 20px',
              borderRadius: 'var(--radius-xs)',
              cursor: 'pointer',
            }}
          >
            Accept
          </button>
          <button
            onClick={() => handle('denied')}
            style={{
              flex: '1 1 auto',
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--text-sm)',
              fontWeight: 'var(--fw-semibold)',
              color: 'var(--text-brand)',
              background: 'transparent',
              border: '1px solid var(--rule-strong)',
              padding: '12px 20px',
              borderRadius: 'var(--radius-xs)',
              cursor: 'pointer',
            }}
          >
            Decline
          </button>
        </div>
      </div>

      <style jsx>{`
        .hawook-consent-buttons {
          display: flex;
          flex-direction: row;
          gap: var(--space-3);
        }
        @media (max-width: 420px) {
          .hawook-consent-buttons {
            flex-direction: column;
          }
        }
        @media (min-width: 768px) {
          .hawook-consent-card {
            margin: 0 var(--space-5) var(--space-5);
            border: 1px solid var(--rule);
            border-radius: var(--radius-xs);
            box-shadow: var(--shadow-lift);
          }
        }
      `}</style>
    </div>
  )
}
