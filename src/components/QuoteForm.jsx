import React, { useState } from 'react'

const usStates = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut',
  'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
  'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan',
  'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire',
  'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
  'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
  'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia',
  'Wisconsin', 'Wyoming'
]

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024 // 4MB client-side limit for serverless upload

export default function QuoteForm() {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    state: '',
    scope: 'All Trades (Full CSI Package)',
    notes: '',
  })
  const [file, setFile] = useState(null)
  const [fileName, setFileName] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')

    if (file && file.size > MAX_UPLOAD_BYTES) {
      setLoading(false)
      setErrorMsg(
        'Selected file exceeds the 4MB direct upload limit. Please upload your plans to Google Drive or Dropbox and paste the link in the notes field below.'
      )
      return
    }

    const data = new FormData()
    data.append('name', formData.name)
    data.append('company', formData.company || 'Not Specified')
    data.append('email', formData.email)
    data.append('state', formData.state)
    data.append('scope', formData.scope)
    data.append('notes', formData.notes || 'None')
    if (file) {
      data.append('attachment', file)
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
      setSubmitted(true)
    } catch (err) {
      console.error('Form dispatch error:', err)
      setErrorMsg(
        err.name === 'AbortError'
          ? 'The request timed out after 30 seconds. Please email your plans directly to basimoutreach@gmail.com.'
          : `${err.message || 'Could not send form.'} Please email your plans directly to basimoutreach@gmail.com.`
      )
    } finally {
      clearTimeout(timer)
      setLoading(false)
    }
  }

  const handleFileChange = (e) => {
    const selected = e.target.files && e.target.files[0]
    if (!selected) return
    if (selected.size > MAX_UPLOAD_BYTES) {
      setFile(null)
      setFileName(null)
      e.target.value = ''
      setErrorMsg(
        `"${selected.name}" is larger than 4MB. For large plan sets, please upload to Google Drive or Dropbox and paste the share link in the notes field.`
      )
      return
    }
    setErrorMsg('')
    setFile(selected)
    setFileName(selected.name)
  }

  return (
    <section className="section quote-section" id="quote">
      <div className="container">
        <div className="quote-layout">
          {/* Left Column: Quick Value Props */}
          <div className="quote-left-info">
            <div className="section-tag navy">Fast & Transparent</div>
            <h3>
              Submit Your Plans & Receive A Fast Bid Proposal
            </h3>
            <p>
              Upload your drawings or paste your plan room link. Our senior estimators will review
              your scope immediately and provide a transparent custom price before any work begins.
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
                <span>Confidential review & secure handling of all drawings</span>
              </div>
            </div>
          </div>

          {/* Right Column: Simplified, Streamlined Form */}
          <div className="quote-form-card">
            <h4 className="form-header-title">Request Your Free Quote</h4>
            <p className="form-header-subtitle">
              Simple 1-minute plan submission. Zero obligation.
            </p>

            {submitted ? (
              <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>✅</div>
                <h3 style={{ color: '#0b1a30', marginBottom: '10px', fontFamily: 'var(--font-heading)' }}>
                  Plans Received Successfully!
                </h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  Our senior estimating team has started reviewing your drawings. You will receive an official
                  custom quote in your inbox shortly.
                </p>
                <div style={{ marginTop: '22px', display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-navy"
                    onClick={() => setSubmitted(false)}
                  >
                    Submit Another Project
                  </button>
                  <a
                    className="btn btn-outline-white"
                    style={{ color: '#0b1a30', borderColor: '#cbd5e1', textDecoration: 'none' }}
                    href="mailto:info@usestimatespro.com?subject=Additional%20Plans%20and%20Specifications"
                  >
                    ✉️ Email Plans Directly
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} aria-label="Construction Takeoff Quote Request">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="quote-fullname" className="form-label">Full Name *</label>
                    <input
                      id="quote-fullname"
                      name="fullName"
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
                    <label htmlFor="quote-company" className="form-label">Company / Contractor Name</label>
                    <input
                      id="quote-company"
                      name="company"
                      type="text"
                      className="form-control"
                      placeholder="e.g. Miller Builders LLC"
                      autoComplete="organization"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="quote-email" className="form-label">Work Email *</label>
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

                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="quote-state" className="form-label">Project State *</label>
                    <select
                      id="quote-state"
                      name="state"
                      className="form-control"
                      required
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    >
                      <option value="">Select Project State</option>
                      {usStates.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="quote-scope" className="form-label">Trade / Scope Needed *</label>
                    <select
                      id="quote-scope"
                      name="scope"
                      className="form-control"
                      value={formData.scope}
                      onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                    >
                      <option>All Trades (Full CSI Package)</option>
                      <option>Div 03 — Concrete & Rebar</option>
                      <option>Div 04 — Masonry & Stone</option>
                      <option>Div 05 — Structural Steel</option>
                      <option>Div 06 — Framing & Timber</option>
                      <option>Div 07 — Roofing & Waterproofing</option>
                      <option>Div 08 — Doors & Windows</option>
                      <option>Div 09 — Drywall & Finishes</option>
                      <option>Div 21–28 — Full MEP Package</option>
                      <option>Civil, Site & Earthwork</option>
                      <option>Custom Single Scope</option>
                    </select>
                  </div>
                </div>

                {/* Upload or Link Area */}
                <div className="form-group">
                  <label htmlFor="quote-file" className="form-label">Upload Plans or Drawings (PDF, ZIP, DWG)</label>
                  <div className="file-drop-area">
                    <input
                      id="quote-file"
                      name="file"
                      type="file"
                      aria-label="Upload drawing plans or specifications (PDF, ZIP, DWG)"
                      onChange={handleFileChange}
                    />
                    <div className="file-drop-icon" aria-hidden="true">📁</div>
                    <div className="file-drop-text">
                      {fileName ? (
                        <strong style={{ color: '#16a34a' }}>Selected: {fileName}</strong>
                      ) : (
                        <span>
                          <strong>Click to select drawings</strong> or drag files here<br />
                          <small style={{ color: '#64748b' }}>PDF, ZIP, DWG up to 4MB (for larger files, paste a Google Drive / Dropbox link below)</small>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="quote-notes" className="form-label" style={{ fontSize: '0.85rem' }}>Plan Download Link or Project Notes</label>
                  <input
                    id="quote-notes"
                    name="notes"
                    type="text"
                    className="form-control"
                    aria-label="Optional: Paste plan link (Dropbox, Google Drive, Procore) or scope notes"
                    placeholder="Optional: Paste plan link (Dropbox, Google Drive, Procore) or notes..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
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
                  aria-label="Submit construction plans for free takeoff quote"
                >
                  {loading ? 'Reviewing Your Request…' : 'Submit Plans For Free Quote →'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
