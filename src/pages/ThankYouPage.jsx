import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import SEO from '../components/SEO'

export default function ThankYouPage() {
  const location = useLocation()
  const name = location.state?.name

  return (
    <div className="subpage-wrapper">
      <SEO
        title="Thank You | US Estimates Pro"
        description="Your request has been received. You will be contacted by our estimating team shortly."
        path="/thank-you"
      />

      <section className="section" style={{ padding: '110px 0 90px', minHeight: '65vh', display: 'flex', alignItems: 'center' }}>
        <div className="container" style={{ maxWidth: '680px', textAlign: 'center' }}>
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderTop: '5px solid var(--red)',
              borderRadius: '12px',
              padding: '48px 32px',
              boxShadow: 'var(--shadow-lg)',
            }}
          >
            <div style={{ fontSize: '3.2rem', marginBottom: '16px' }} aria-hidden="true">✅</div>
            <h1 className="section-title" style={{ marginBottom: '14px', fontSize: '2rem' }}>
              {name ? `Thank You, ${name}!` : 'Thank You!'}
            </h1>
            <p style={{ color: '#334155', fontSize: '1.12rem', lineHeight: 1.65, marginBottom: '28px' }}>
              Your details have been received. <strong>You will be contacted by our team</strong> shortly.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/" className="btn btn-navy" style={{ textDecoration: 'none' }}>
                ← Back to Home
              </Link>
              <Link to="/services" className="btn btn-red" style={{ textDecoration: 'none' }}>
                Explore Our Services
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
