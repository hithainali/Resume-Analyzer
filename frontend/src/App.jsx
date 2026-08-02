import { useState, useRef } from 'react'
import './App.css'

function App() {
  const [stage, setStage] = useState('input')
  const [file, setFile] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  function handleFileChange(event) {
    const selectedFile = event.target.files[0]
    setFile(selectedFile)
  }

  function openFilePicker() {
    fileInputRef.current.click()
  }

  async function handleAnalyze() {
    if (!file) return
    setStage('processing')
    setError(null)

    try {
      const formData = new FormData()
      formData.append('resume', file)

      const response = await fetch('https://resume-analyzer-74cj.onrender.com/analyze', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const text = await response.text()
        let message = 'Server returned an error'
        try {
          const jsonResponse = JSON.parse(text)
          message = jsonResponse.error || text || message
        } catch {
          message = text || message
        }
        throw new Error(message)
      }

      const data = await response.json()
      setAnalysis(data)
      setStage('result')
    } catch (error) {
      console.error(error)
      setError(error?.message || 'Unable to analyze resume. Please try again.')
      setStage('input')
    }
  }

  function resetAll() {
    setFile(null)
    setAnalysis(null)
    setError(null)
    setStage('input')
  }

  function getScoreLabel(score) {
    if (score >= 90) return 'Excellent score'
    if (score >= 75) return 'Strong score'
    if (score >= 60) return 'Good score'
    return 'Needs improvement'
  }

  const scoreLabel = analysis ? getScoreLabel(analysis.score ?? 0) : ''

  return (
    <div className="page">
      <div className="topbar">
        <div className="brand">
          <div className="brand-icon">📄</div>
          <p className="brand-name">Resume Analyzer</p>
        </div>
      </div>

      <div className="container">
        {stage === 'input' && (
          <section className="hero-card">
            <div className="hero-copy">
              <p className="eyebrow">Resume Review</p>
              <h1 className="title">
                Analyze your resume with <span className="accent">AI</span>
              </h1>
              <p className="subtitle">
                Upload your resume and receive a concise ATS score, skill extraction, and targeted improvement suggestions.
              </p>
              <div className="hero-actions">
                <button className="primary-button" onClick={openFilePicker}>
                  Choose Resume
                </button>
                <span className="hint">Accepts PDF / DOCX</span>
              </div>
              {error && <div className="error-banner">{error}</div>}
            </div>

            <div className="upload-card">
              <div className="upload-visual">
                <div className="upload-icon">📄</div>
                <p className="upload-title">Upload your resume</p>
                <p className="upload-description">Select a file to begin the analysis.</p>
              </div>

              <div className="upload-footer">
                {file ? (
                  <div className="selected-file">
                    <span className="file-dot" /> {file.name}
                  </div>
                ) : (
                  <p className="upload-status">No file selected</p>
                )}
                <button className="secondary-button" onClick={handleAnalyze} disabled={!file}>
                  Analyze Resume
                </button>
              </div>
            </div>
          </section>
        )}

        {stage === 'processing' && (
          <section className="processing-card">
            <div className="processing-header">
              <div className="processing-badge">Processing</div>
              <h1 className="title">Analyzing your resume</h1>
              <p className="processing-copy">
                Extracting skills, evaluating ATS compatibility, and preparing your feedback.
              </p>
            </div>
            <div className="meter">
              <div className="meter-bar" />
            </div>
          </section>
        )}

        {stage === 'result' && analysis && (
          <section className="result-card">
            <div className="result-header">
              <div>
                <p className="eyebrow">Analysis Result</p>
                <h1 className="title">
                  Your resume review is ready
                </h1>
              </div>
              <button className="primary-button" onClick={resetAll}>
                Upload another
              </button>
            </div>
            <p className="subtitle">Here&apos;s how your resume performed and what you can improve.</p>

            <div className="result-grid">
              <div className="panel highlight-panel">
                <div className="panel-heading">
                  <p className="panel-title">ATS Score</p>
                  <span className="score-badge">{scoreLabel}</span>
                </div>
                <div className="score-ring">
                  <span>{analysis.score}%</span>
                </div>
                <p className="panel-copy">
                  Your resume received an ATS compatibility score based on extracted skills and structure.
                </p>
              </div>

              <div className="panel skill-panel">
                <div className="panel-heading">
                  <p className="panel-title">Skills Found</p>
                </div>
                <div className="tag-grid">
                  {Array.isArray(analysis.skills) && analysis.skills.length > 0 ? (
                    analysis.skills.map((skill) => (
                      <span className="skill-tag" key={skill}>{skill}</span>
                    ))
                  ) : (
                    <p className="empty-state">No skills were detected.</p>
                  )}
                </div>
              </div>

              <div className="panel suggestion-panel" style={{ gridColumn: '1 / -1' }}>
                <div className="panel-heading">
                  <p className="panel-title">Suggestions for Improvement</p>
                </div>
                <div className="suggestion-list">
                  {Array.isArray(analysis.suggestions) && analysis.suggestions.length > 0 ? (
                    analysis.suggestions.map((suggestion) => (
                      <div className="suggestion-item" key={suggestion}>
                        <span className="suggestion-icon">•</span>
                        <p>{suggestion}</p>
                      </div>
                    ))
                  ) : (
                    <p className="empty-state">No suggestions were provided.</p>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
    </div>
  )
}

export default App
