import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function QuoteForm() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
  })
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')

    const data = new FormData()
    data.append('name', formData.name.trim())
    data.append('email', formData.email.trim())
    if (formData.phone.trim()) {
      data.append('phone', formData.phone.trim())
    }

    const apiUrl =
      typeof window !== 'undefined' && window.location.protocol === 'file:'
        ? 'https://www.usestimatespro.com/api/quote'
        : '/api/quote'

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 30000)

    try {
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: data,
        signal: controller.signal,
      })
      const result = await res.json().catch(() => ({}))
      if (!res.ok || result.success !== true) {
        throw new Error(result.message || 'Submission could not be delivered.')
      }
      navigate('/thank-you', { state: { name: formData.name.trim() } })
    } catch (err) {
      console.error('Form dispatch error:', err)
      setErrorMsg(
        err.name === 'AbortError'
          ? 'The request timed out after 30 seconds. Please email us directly at basimoutreach@gmail.com.'
          : `${err.message || 'Could not send form.'} Please email us directly at basimoutreach@gmail.com.`
      )
    } finally {
      clearTimeout(timer)
      setLoading(false)
    }
  }

  return (
    <section className="section quote-section" id="quote">
      <div className="container">
        <div className="quote-layout">
          {/* Left Column: Quick Value Props */}
          <div className="quote-left-info">
            <div className="section-tag navy">Fast &amp; Transparent</div>
            <h3>
              Get A Fast Quote From Our Estimating Team
            </h3>
            <p>
              Leave your name and email below. Our senior estimating team will reach out
              promptly to discuss your project and provide a transparent upfront quote.
            </p>

            <div className="quote-bullets">
              <div className="quote-bullet-item">
                <span className="icon">✓</span>
                <span>Transparent upfront proposal — no surprise hourly invoices</span>
              </div>
              <div className="quote-bullet-item">
                <span className="icon">✓</span>
                <span>Audited by a veteran senior construction estimator</span>
              </div>
              <div className="quote-bullet-item">
                <span className="icon">✓</span>
                <span>Complete editable Excel workbook + marked Bluebeam PDFs</span>
              </div>
              <div className="quote-bullet-item">
                <span className="icon">✓</span>
                <span>Confidential review &amp; secure handling of all drawings</span>
              </div>
            </div>
          </div>

          {/* Right Column: Simple Callback Form */}
          <div className="quote-form-card">
            <h4 className="form-header-title">Request Your Free Quote</h4>
            <p className="form-header-subtitle">
              Quick 30-second request. Zero obligation.
            </p>

            <form onSubmit={handleSubmit} aria-label="Construction Takeoff Quote Request">
              <div className="form-group">
                <label htmlFor="quote-fullname" className="form-label">Full Name *</label>
                <input
                  id="quote-fullname"
                  name="name"
                  type="text"
                  className="form-control"
                  placeholder="e.g. John Miller"
                  required
                  autoComplete="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="quote-email" className="form-label">Email *</label>
                <input
                  id="quote-email"
                  name="email"
                  type="email"
                  className="form-control"
                  placeholder="john@company.com"
                  required
                  autoComplete="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="quote-phone" className="form-label">Phone Number (Optional)</label>
                <input
                  id="quote-phone"
                  name="phone"
                  type="tel"
                  className="form-control"
                  placeholder="e.g. (555) 234-5678 (optional)"
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  style={{
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    color: '#991b1b',
                    padding: '12px 14px',
                    borderRadius: '6px',
                    fontSize: '0.9rem',
                    marginBottom: '14px',
                  }}
                >
                  ⚠️ {errorMsg}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-red"
                style={{ width: '100%', padding: '14px', fontSize: '1rem' }}
                disabled={loading}
                aria-label="Submit request for free quote"
              >
                {loading ? 'Submitting Request…' : 'Get Free Quote →'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
