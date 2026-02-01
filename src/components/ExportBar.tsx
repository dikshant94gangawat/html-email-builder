import { useState } from 'react'
import styles from './ExportBar.module.css'

interface ExportBarProps {
  getHtml: () => string
  viewMode: 'editor' | 'preview' | 'code'
  onViewModeChange: (mode: 'editor' | 'preview' | 'code') => void
}

export function ExportBar({ getHtml, viewMode, onViewModeChange }: ExportBarProps) {
  const [copied, setCopied] = useState<'full' | 'minified' | null>(null)

  const copy = (text: string, kind: 'full' | 'minified') => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(kind)
      setTimeout(() => setCopied(null), 2000)
    })
  }

  const downloadHtml = () => {
    // Use exact same HTML as Code view (getHtml uses docRef.current in App)
    const html = getHtml()
    if (!html || html.trim().length === 0) return
    const blob = new Blob([html], { type: 'text/html; charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'email.html'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className={styles.bar}>
      <div className={styles.viewToggle}>
        <button
          type="button"
          className={viewMode === 'editor' ? styles.btnActive : styles.btn}
          onClick={() => onViewModeChange('editor')}
        >
          Editor
        </button>
        <button
          type="button"
          className={viewMode === 'preview' ? styles.btnActive : styles.btn}
          onClick={() => onViewModeChange('preview')}
        >
          Preview
        </button>
        <button
          type="button"
          className={viewMode === 'code' ? styles.btnActive : styles.btn}
          onClick={() => onViewModeChange('code')}
        >
          Code
        </button>
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.btn}
          onClick={() => copy(getHtml(), 'full')}
          title="Copy full HTML"
        >
          {copied === 'full' ? 'Copied!' : 'Copy HTML'}
        </button>
        <button
          type="button"
          className={styles.btn}
          onClick={() => copy(getHtml().replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim(), 'minified')}
          title="Copy minified HTML"
        >
          {copied === 'minified' ? 'Copied!' : 'Copy minified'}
        </button>
        <button
          type="button"
          className={styles.btn}
          onClick={downloadHtml}
        >
          Download HTML
        </button>
      </div>
    </div>
  )
}
