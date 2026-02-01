import { useState, useEffect, useRef, useCallback } from 'react'
import styles from './Preview.module.css'

export type PreviewDevice = 'desktop' | 'tablet' | 'mobile' | 'custom'

const DEVICES: { id: PreviewDevice; label: string; width: number }[] = [
  { id: 'desktop', label: 'Desktop', width: 600 },
  { id: 'tablet', label: 'iPad / Tablet', width: 768 },
  { id: 'mobile', label: 'Mobile', width: 375 },
  { id: 'custom', label: 'Custom', width: 600 },
]

const MIN_CANVAS_WIDTH = 320
const MAX_CANVAS_WIDTH = 1200

interface PreviewProps {
  html: string
  width?: number
  label?: string
}

export function Preview({ html, width = 600, label = 'Desktop' }: PreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const htmlRef = useRef(html)
  htmlRef.current = html

  const writeToIframe = useCallback(() => {
    const iframe = iframeRef.current
    if (!iframe) return
    const doc = iframe.contentDocument
    if (!doc) return
    const content = htmlRef.current
    if (!content || content.trim().length === 0) return
    try {
      doc.open()
      doc.write(content)
      doc.close()
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    writeToIframe()
  }, [html, writeToIframe])

  const handleLoad = useCallback(() => {
    writeToIframe()
  }, [writeToIframe])

  return (
    <div className={styles.wrap}>
      {label && <div className={styles.label}>{label}</div>}
      <div
        className={styles.frameWrap}
        style={{ width: width + 'px', minWidth: 0, maxWidth: '100%' }}
      >
        <iframe
          ref={iframeRef}
          title="Email preview"
          className={styles.iframe}
          src="about:blank"
          onLoad={handleLoad}
        />
      </div>
    </div>
  )
}

interface PreviewWithDevicesProps {
  html: string
}

export function PreviewWithDevices({ html }: PreviewWithDevicesProps) {
  const [device, setDevice] = useState<PreviewDevice>('desktop')
  const [customWidth, setCustomWidth] = useState(600)
  const config = DEVICES.find((d) => d.id === device) ?? DEVICES[0]
  const width = device === 'custom' ? customWidth : config.width
  const clampedWidth = Math.min(MAX_CANVAS_WIDTH, Math.max(MIN_CANVAS_WIDTH, width))

  return (
    <div className={styles.deviceWrap}>
      <div className={styles.deviceRow}>
        <div className={styles.deviceTabs}>
          {DEVICES.map((d) => (
            <button
              key={d.id}
              type="button"
              className={device === d.id ? styles.deviceTabActive : styles.deviceTab}
              onClick={() => setDevice(d.id)}
            >
              {d.label} {d.id !== 'custom' && `(${d.width}px)`}
            </button>
          ))}
        </div>
        {device === 'custom' && (
          <div className={styles.customWidthWrap}>
            <label className={styles.customWidthLabel} htmlFor="preview-canvas-width">
              Width (px)
            </label>
            <input
              id="preview-canvas-width"
              type="number"
              min={MIN_CANVAS_WIDTH}
              max={MAX_CANVAS_WIDTH}
              value={customWidth}
              onChange={(e) => setCustomWidth(parseInt(e.target.value, 10) || MIN_CANVAS_WIDTH)}
              className={styles.customWidthInput}
            />
          </div>
        )}
      </div>
      <div className={styles.deviceFrame}>
        <Preview
          html={html}
          width={clampedWidth}
          label={device === 'custom' ? `Custom (${clampedWidth}px)` : `${config.label} (${clampedWidth}px)`}
        />
      </div>
    </div>
  )
}
