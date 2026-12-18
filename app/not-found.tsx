import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Page not found',
}

const labelStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: 'var(--text-label)',
  fontWeight: 'var(--fw-bold)',
  letterSpacing: 'var(--tracking-label)',
  textTransform: 'uppercase',
  color: 'var(--text-brand)',
  marginBottom: 'var(--space-4)',
}

const linkStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: 'var(--text-sm)',
  color: 'var(--text-brand)',
  textDecoration: 'none',
}

const primaryButton: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: 'var(--font-sans)',
  fontSize: 'var(--text-sm)',
  fontWeight: 'var(--fw-medium)',
  background: 'var(--bg-brand)',
  color: 'var(--text-on-brand)',
  padding: '12px 20px',
  borderRadius: 'var(--radius-xs)',
  textDecoration: 'none',
}

const secondaryButton: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: 'var(--font-sans)',
  fontSize: 'var(--text-sm)',
  fontWeight: 'var(--fw-medium)',
  border: '1px solid var(--rule-strong)',
  color: 'var(--text-brand)',
  padding: '12px 20px',
  borderRadius: 'var(--radius-xs)',
  textDecoration: 'none',
  background: 'transparent',
}

export default function NotFound() {
  return (
    <div style={{
      maxWidth: 'var(--container-narrow)',
      margin: '0 auto',
      padding: 'var(--space-12) var(--gutter)',
      textAlign: 'center',
    }}>
      <p style={labelStyle}>404</p>
      <h1 style={{
        fontFamily: 'var(--font-display)',
        fontSize: 'clamp(1.75rem, 4vw, var(--text-display-4))',
        fontWeight: 'var(--fw-medium)',
        color: 'var(--text-brand)',
        lineHeight: 'var(--lh-title)',
        letterSpacing: 'var(--tracking-tight)',
        margin: '0 0 var(--space-5)',
      }}>
        Page not found
      </h1>
      <p style={{
        fontFamily: 'var(--font-sans)',
        fontSize: 'var(--text-base)',
        color: 'var(--text-secondary)',
        lineHeight: 'var(--lh-editorial)',
        margin: '0 0 var(--space-9)',
      }}>
        This page doesn&apos;t exist or has been moved. Try one of these instead:
      </p>
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 'var(--space-3)',
        justifyContent: 'center',
        marginBottom: 'var(--space-10)',
      }}>
        <Link href="/projects" style={primaryButton}>Browse projects</Link>
        <Link href="/" style={secondaryButton}>Go home</Link>
      </div>
      <div style={{ textAlign: 'left', maxWidth: 280, margin: '0 auto' }}>
        <p style={{
          fontFamily: 'var(--font-sans)',
          fontSize: 'var(--text-label)',
          fontWeight: 'var(--fw-bold)',
          letterSpacing: 'var(--tracking-label)',
          textTransform: 'uppercase',
          color: 'var(--text-tertiary)',
          marginBottom: 'var(--space-4)',
        }}>
          Useful links
        </p>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <li><Link href="/projects" style={linkStyle}>→ All projects</Link></li>
          <li><Link href="/articles" style={linkStyle}>→ Articles</Link></li>
          <li><Link href="/guides" style={linkStyle}>→ Guides</Link></li>
          <li><Link href="/areas" style={linkStyle}>→ Phuket areas</Link></li>
          <li><Link href="/about" style={linkStyle}>→ About Hawook</Link></li>
        </ul>
      </div>
    </div>
  )
}
