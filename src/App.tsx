import { useState, useRef } from 'react'
import { useEmailDoc } from './store/useEmailDoc'
import { generateEmailHtml } from './render/emailHtml'
import { BlockPalette } from './components/BlockPalette'
import { Canvas } from './components/Canvas'
import { PropertiesPanel } from './components/PropertiesPanel'
import { PreviewWithDevices } from './components/Preview'
import { ExportBar } from './components/ExportBar'
import styles from './App.module.css'

type ViewMode = 'editor' | 'preview' | 'code'

type CanvasWidthPreset = 'desktop' | 'tablet' | 'mobile' | 'custom'

const CANVAS_WIDTHS: { id: CanvasWidthPreset; label: string; width: number }[] = [
  { id: 'desktop', label: '600px', width: 600 },
  { id: 'tablet', label: '768px', width: 768 },
  { id: 'mobile', label: '375px', width: 375 },
  { id: 'custom', label: 'Custom', width: 600 },
]

const MIN_CANVAS_WIDTH = 320
const MAX_CANVAS_WIDTH = 1200

function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('editor')
  const [canvasPreset, setCanvasPreset] = useState<CanvasWidthPreset>('desktop')
  const [customCanvasWidth, setCustomCanvasWidth] = useState(600)
  const {
    doc,
    selectedId,
    selectedBlock,
    setSelectedId,
    updateBlock,
    addSectionAt,
    addTextToSection,
    addBlockToSection,
    addBlockToColumn,
    addColumnsBlockToSection,
    addBlockToColumnsBlock,
    deleteBlock,
  } = useEmailDoc()

  const docRef = useRef(doc)
  docRef.current = doc
  const getHtml = () => generateEmailHtml(docRef.current, { minify: false, imageSrc: 'filename' })
  const htmlPreview = generateEmailHtml(doc, { minify: false, imageSrc: 'full' })
  const htmlCode = generateEmailHtml(doc, { minify: false, imageSrc: 'filename' })

  const canvasWidth =
    canvasPreset === 'custom'
      ? Math.min(MAX_CANVAS_WIDTH, Math.max(MIN_CANVAS_WIDTH, customCanvasWidth))
      : CANVAS_WIDTHS.find((c) => c.id === canvasPreset)?.width ?? 600

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.title}>HTML Email Builder</h1>
        <ExportBar
          getHtml={getHtml}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />
      </header>

      <main className={styles.main}>
        {/* Keep all three views mounted so they stay in sync with the same doc/html */}
        <div
          className={styles.editorView}
          style={{ display: viewMode === 'editor' ? 'flex' : 'none' }}
        >
          <BlockPalette onDragStart={() => {}} />
          <div
            className={styles.canvasArea}
            onClick={() => setSelectedId(null)}
          >
            <div className={styles.canvasWidthBar}>
              <span className={styles.canvasWidthLabel}>Canvas width</span>
              <div className={styles.canvasWidthOptions}>
                {CANVAS_WIDTHS.filter((c) => c.id !== 'custom').map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={canvasPreset === c.id ? styles.canvasWidthBtnActive : styles.canvasWidthBtn}
                    onClick={() => setCanvasPreset(c.id)}
                  >
                    {c.label}
                  </button>
                ))}
                <button
                  type="button"
                  className={canvasPreset === 'custom' ? styles.canvasWidthBtnActive : styles.canvasWidthBtn}
                  onClick={() => setCanvasPreset('custom')}
                >
                  Custom
                </button>
                {canvasPreset === 'custom' && (
                  <div className={styles.canvasWidthCustomWrap}>
                    <input
                      type="number"
                      min={MIN_CANVAS_WIDTH}
                      max={MAX_CANVAS_WIDTH}
                      value={customCanvasWidth}
                      onChange={(e) =>
                        setCustomCanvasWidth(parseInt(e.target.value, 10) || MIN_CANVAS_WIDTH)
                      }
                      className={styles.canvasWidthInput}
                    />
                    <span className={styles.canvasWidthPx}>px</span>
                  </div>
                )}
              </div>
            </div>
            <div
              className={styles.canvasInner}
              style={{ maxWidth: canvasWidth + 'px' }}
            >
              <Canvas
                doc={doc}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onDropSection={addSectionAt}
                onDropTextInSection={addTextToSection}
                onAddBlock={addBlockToSection}
                onAddBlockToColumn={addBlockToColumn}
                onAddColumnsBlockToSection={addColumnsBlockToSection}
                onAddBlockToColumnsBlock={addBlockToColumnsBlock}
                onUpdateBlock={updateBlock}
              />
            </div>
          </div>
          <PropertiesPanel
            block={selectedBlock}
            onUpdate={updateBlock}
            onDelete={deleteBlock}
          />
        </div>

        <div
          className={styles.previewArea}
          style={{ display: viewMode === 'preview' ? 'block' : 'none' }}
        >
          <PreviewWithDevices html={htmlPreview} />
        </div>

        <div
          className={styles.codeArea}
          style={{ display: viewMode === 'code' ? 'block' : 'none' }}
        >
          <pre className={styles.code}>
            <code>{htmlCode}</code>
          </pre>
        </div>
      </main>
    </div>
  )
}

export default App
