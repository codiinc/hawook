'use client'

import { CONSENT_OPEN_EVENT } from './CookieConsent'

export default function CookiePreferencesButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
      style={{
        fontFamily: 'var(--font-sans)',
        fontSize: 'var(--text-sm)',
        color: 'var(--text-on-inverse-muted)',
        background: 'transparent',
        border: 'none',
        padding: 0,
        cursor: 'pointer',
        textDecoration: 'none',
        textAlign: 'left',
      }}
    >
      Cookie preferences
    </button>
  )
}
