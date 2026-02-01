import { useState, useRef, useEffect } from 'react'
import type { EmailDocument, SectionBlock, ColumnsBlock, BlockType, Block } from '../types/schema'
import type { TextBlock, ImageBlock, ButtonBlock, SpacerBlock } from '../types/schema'
import styles from './Canvas.module.css'

const CONTENT_BLOCK_TYPES: { type: BlockType; label: string }[] = [
  { type: 'text', label: 'Text' },
  { type: 'image', label: 'Image' },
  { type: 'button', label: 'Button' },
  { type: 'divider', label: 'Divider' },
  { type: 'spacer', label: 'Spacer' },
]

/** Renders image block in canvas; overlay is draggable when onUpdateOverlay provided. */
function ImageBlockPreview({
  block,
  onUpdateOverlay,
}: {
  block: ImageBlock
  onUpdateOverlay?: (updates: Partial<ImageBlock>) => void
}) {
  const [error, setError] = useState(false)
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null)
  const containerRef = useRef<HTMLSpanElement>(null)
  const dragPosRef = useRef<{ x: number; y: number } | null>(null)

  const src = block.src?.trim()
  const showImg = src && !error
  const overlayText = block.overlayText?.trim()
  const position = block.overlayPosition ?? 'bottom'
  const overlayColor = block.overlayTextColor ?? '#ffffff'
  const overlayX = block.overlayX
  const overlayY = block.overlayY
  const fontSize = block.overlayFontSize ?? 12
  const fontFamily = block.overlayFontFamily ?? ''
  const fontWeight = block.overlayFontWeight ?? 'normal'
  const textAlign = block.overlayTextAlign ?? 'center'
  const letterSpacing = block.overlayLetterSpacing
  const textDecoration = block.overlayTextDecoration ?? 'none'

  const displayX = dragPos !== null ? dragPos.x : overlayX
  const displayY = dragPos !== null ? dragPos.y : overlayY
  const useCustomPos = displayX != null && displayY != null

  useEffect(() => {
    if (!onUpdateOverlay || !overlayText) return
    const onMove = (e: MouseEvent) => {
      if (dragPosRef.current === null) return
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
      const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100))
      dragPosRef.current = { x, y }
      setDragPos({ x, y })
    }
    const onUp = () => {
      if (dragPosRef.current !== null && onUpdateOverlay) {
        onUpdateOverlay({ overlayX: dragPosRef.current.x, overlayY: dragPosRef.current.y })
        dragPosRef.current = null
        setDragPos(null)
      }
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [onUpdateOverlay, overlayText])

  const overlayStyle: React.CSSProperties = {
    position: 'absolute',
    padding: '6px 8px',
    color: overlayColor,
    fontSize,
    fontFamily: fontFamily || undefined,
    fontWeight: fontWeight === 'bold' ? 'bold' : 'normal',
    textAlign,
    textShadow: '0 1px 2px rgba(0,0,0,0.8)',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    letterSpacing: letterSpacing != null ? `${letterSpacing}px` : undefined,
    textDecoration,
    lineHeight: 1.3,
    ...(useCustomPos
      ? { left: `${displayX}%`, top: `${displayY}%`, transform: 'translate(-50%, -50%)' }
      : {
          left: 0,
          right: 0,
          ...(position === 'top' && { top: 0 }),
          ...(position === 'bottom' && { bottom: 0 }),
          ...(position === 'center' && { top: '50%', transform: 'translateY(-50%)' }),
        }),
  }

  return (
    <span className={styles.blockPreview}>
      {showImg ? (
        <span
          ref={containerRef}
          style={{ position: 'relative', display: 'inline-block', maxWidth: '100%' }}
        >
          <img
            src={src}
            alt={block.alt ?? ''}
            style={{ maxWidth: '100%', height: 'auto', maxHeight: 120, display: 'block', verticalAlign: 'top' }}
            onLoad={() => setError(false)}
            onError={() => setError(true)}
          />
          {overlayText && (
            <span
              style={overlayStyle}
              onMouseDown={(e) => {
                if (onUpdateOverlay && e.button === 0) {
                  e.preventDefault()
                  const el = containerRef.current
                  if (!el) return
                  const rect = el.getBoundingClientRect()
                  const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
                  const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100))
                  dragPosRef.current = { x, y }
                  setDragPos({ x, y })
                }
              }}
              title={onUpdateOverlay ? 'Drag to move overlay' : undefined}
              className={onUpdateOverlay ? styles.overlayDraggable : undefined}
            >
              {overlayText}
            </span>
          )}
        </span>
      ) : (
        <span>Image</span>
      )}
    </span>
  )
}

type SectionLayout = 1 | 2 | 3 | 4

interface CanvasProps {
  doc: EmailDocument
  selectedId: string | null
  onSelect: (id: string | null) => void
  onDropSection: (index: number, layout?: SectionLayout) => void
  onDropTextInSection: (sectionId: string, atIndex: number) => void
  onAddBlock: (sectionId: string, type: BlockType, atIndex: number) => void
  onAddBlockToColumn: (sectionId: string, columnIndex: number, type: BlockType) => void
  onAddColumnsBlockToSection: (sectionId: string, atIndex: number, columnCount: 2 | 3 | 4) => void
  onAddBlockToColumnsBlock: (columnsBlockId: string, columnIndex: number, type: BlockType) => void
  onUpdateBlock?: (blockId: string, updates: Partial<Block>) => void
}

export function Canvas({
  doc,
  selectedId,
  onSelect,
  onDropSection,
  onDropTextInSection,
  onAddBlock,
  onAddBlockToColumn,
  onAddColumnsBlockToSection,
  onAddBlockToColumnsBlock,
  onUpdateBlock,
}: CanvasProps) {
  const [addMenu, setAddMenu] = useState<{ sectionId: string; atIndex: number } | null>(null)
  const [addColumnMenu, setAddColumnMenu] = useState<{
    sectionId: string
    columnIndex: number
  } | null>(null)
  const [addColumnsBlockMenu, setAddColumnsBlockMenu] = useState<{
    columnsBlockId: string
    columnIndex: number
  } | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!addMenu && !addColumnMenu && !addColumnsBlockMenu) return
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAddMenu(null)
        setAddColumnMenu(null)
        setAddColumnsBlockMenu(null)
      }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [addMenu, addColumnMenu, addColumnsBlockMenu])

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  const blockTypeFromEvent = (e: React.DragEvent): BlockType | null => {
    const raw = e.dataTransfer.getData('application/block-type') || e.dataTransfer.getData('text/plain')
    if (!raw) return null
    if (raw === 'section' || raw.startsWith('section:')) return 'section'
    if (['text', 'image', 'button', 'divider', 'spacer'].includes(raw)) return raw as BlockType
    return null
  }

  const sectionLayoutFromEvent = (e: React.DragEvent): SectionLayout => {
    const layoutStr =
      e.dataTransfer.getData('application/section-layout') ||
      (() => {
        const plain = e.dataTransfer.getData('text/plain')
        if (plain?.startsWith('section:')) return plain.slice(8)
        return ''
      })()
    return layoutStr
      ? (Math.min(4, Math.max(1, parseInt(layoutStr, 10) || 1)) as SectionLayout)
      : 1
  }

  const handleDropRoot = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    e.currentTarget.classList.remove(styles.dragOver)
    const type = blockTypeFromEvent(e)
    if (type === 'section') {
      const layout = sectionLayoutFromEvent(e)
      onDropSection(index, layout)
    }
  }

  const handleDropInSection = (e: React.DragEvent, sectionId: string, atIndex: number) => {
    e.preventDefault()
    e.currentTarget.classList.remove(styles.dragOver)
    const type = blockTypeFromEvent(e)
    if (!type) return
    if (type === 'section') {
      const section = doc.blocks[sectionId] as SectionBlock | undefined
      if (section?.type !== 'section' || (section.layout ?? 1) !== 1) return
      const layout = sectionLayoutFromEvent(e)
      if (layout >= 2 && layout <= 4) onAddColumnsBlockToSection(sectionId, atIndex, layout)
      return
    }
    if (type === 'text') onDropTextInSection(sectionId, atIndex)
    else onAddBlock(sectionId, type, atIndex)
  }

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    if (e.dataTransfer.types.includes('application/block-type') || e.dataTransfer.types.includes('text/plain'))
      e.currentTarget.classList.add(styles.dragOver)
  }
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    if (!e.currentTarget.contains(e.relatedTarget as Node))
      e.currentTarget.classList.remove(styles.dragOver)
  }

  const handleAddBlock = (sectionId: string, atIndex: number, type: BlockType) => {
    setAddMenu(null)
    if (type === 'text') onDropTextInSection(sectionId, atIndex)
    else onAddBlock(sectionId, type, atIndex)
  }

  const handleAddBlockToColumn = (sectionId: string, columnIndex: number, type: BlockType) => {
    setAddColumnMenu(null)
    if (type === 'text') onAddBlockToColumn(sectionId, columnIndex, 'text')
    else onAddBlockToColumn(sectionId, columnIndex, type)
  }

  const handleAddBlockToColumnsBlock = (columnsBlockId: string, columnIndex: number, type: BlockType) => {
    setAddColumnsBlockMenu(null)
    if (type === 'text') onAddBlockToColumnsBlock(columnsBlockId, columnIndex, 'text')
    else onAddBlockToColumnsBlock(columnsBlockId, columnIndex, type)
  }

  return (
    <div className={styles.canvas}>
      {doc.rootBlockIds.map((rootId, rootIndex) => {
        const block = doc.blocks[rootId] as SectionBlock | undefined
        if (block?.type !== 'section') return null
        const layout = block.layout ?? 1
        const children = block.children
        const isColumnLayout = layout >= 2 && layout <= 4
        const items = isColumnLayout ? (block.columnIds ?? []) : children
        return (
          <div key={block.id} className={styles.sectionWrap}>
            <div
              className={styles.dropZone}
              onDragOver={handleDragOver}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDropRoot(e, rootIndex)}
            >
              <span>Drop section here or add:</span>
              <div className={styles.layoutButtons}>
                <button
                  type="button"
                  className={styles.layoutBtn}
                  onClick={(e) => {
                    e.stopPropagation()
                    onDropSection(rootIndex, 1)
                  }}
                >
                  1 col
                </button>
                <button
                  type="button"
                  className={styles.layoutBtn}
                  onClick={(e) => {
                    e.stopPropagation()
                    onDropSection(rootIndex, 2)
                  }}
                >
                  2 col
                </button>
                <button
                  type="button"
                  className={styles.layoutBtn}
                  onClick={(e) => {
                    e.stopPropagation()
                    onDropSection(rootIndex, 3)
                  }}
                >
                  3 col
                </button>
                <button
                  type="button"
                  className={styles.layoutBtn}
                  onClick={(e) => {
                    e.stopPropagation()
                    onDropSection(rootIndex, 4)
                  }}
                >
                  4 col
                </button>
              </div>
            </div>
            <div
              className={`${styles.section} ${selectedId === block.id ? styles.selected : ''}`}
              onClick={(e) => {
                e.stopPropagation()
                onSelect(block.id)
              }}
            >
              <div className={styles.sectionLabel}>
                Section {layout === 1 ? '(1 column)' : `(${layout} columns)`}
              </div>
              {isColumnLayout ? (
                <div
                  className={styles.columnsRow}
                  style={{ gridTemplateColumns: `repeat(${layout}, 1fr)` }}
                >
                  {items.map((childId, colIndex) => {
                    const child = doc.blocks[childId]
                    const showColMenu =
                      addColumnMenu?.sectionId === block.id && addColumnMenu?.columnIndex === colIndex
                    return (
                      <div key={childId} className={styles.columnCell}>
                        <div className={styles.dropZoneWithMenu}>
                          <div
                            className={styles.dropZoneSmall}
                            onClick={(e) => {
                              e.stopPropagation()
                              setAddColumnMenu((prev) =>
                                prev?.sectionId === block.id && prev?.columnIndex === colIndex
                                  ? null
                                  : { sectionId: block.id, columnIndex: colIndex }
                              )
                            }}
                          >
                            +
                          </div>
                          {showColMenu && (
                            <div ref={menuRef} className={styles.addMenu}>
                              <div className={styles.addMenuTitle}>Add / replace block</div>
                              {CONTENT_BLOCK_TYPES.map(({ type, label }) => (
                                <button
                                  key={type}
                                  type="button"
                                  className={styles.addMenuBtn}
                                  onClick={() => handleAddBlockToColumn(block.id, colIndex, type)}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        {child ? (
                          <div
                            className={`${styles.block} ${selectedId === child.id ? styles.selected : ''}`}
                            style={
                              child.type === 'text'
                                ? { textAlign: (child as TextBlock).textAlign ?? 'left' }
                                : undefined
                            }
                            onClick={(e) => {
                              e.stopPropagation()
                              onSelect(child.id)
                            }}
                          >
                            {child.type === 'text' && (
                              <span className={styles.blockPreview}>
                                {(child as TextBlock).content.slice(0, 30)}
                                {(child as TextBlock).content.length > 30 ? '…' : ''}
                              </span>
                            )}
                            {child.type === 'image' && (
                              <ImageBlockPreview
                                block={child as ImageBlock}
                                onUpdateOverlay={onUpdateBlock ? (u) => onUpdateBlock(child.id, u) : undefined}
                              />
                            )}
                            {child.type === 'button' && (
                              <span className={styles.blockPreview}>🔘 {(child as ButtonBlock).label}</span>
                            )}
                            {child.type === 'divider' && <span className={styles.blockPreview}>—</span>}
                            {child.type === 'spacer' && (
                              <span className={styles.blockPreview}>↕ {(child as SpacerBlock).height}px</span>
                            )}
                          </div>
                        ) : (
                          <div className={styles.columnPlaceholder}>Column {colIndex + 1}</div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <>
                  {children.map((childId, childIndex) => {
                    const child = doc.blocks[childId]
                    if (!child) return null
                    if (child.type === 'columns') {
                      const colBlock = child as ColumnsBlock
                      const colCount = colBlock.columnCount
                      const colIds = colBlock.columnIds ?? []
                      return (
                        <div key={child.id} className={styles.blockRow}>
                          <div className={styles.dropZoneWithMenu}>
                            <div
                              className={styles.dropZoneSmall}
                              onDragOver={handleDragOver}
                              onDragEnter={handleDragEnter}
                              onDragLeave={handleDragLeave}
                              onDrop={(e) => handleDropInSection(e, block.id, childIndex)}
                              onClick={(e) => {
                                e.stopPropagation()
                                setAddMenu((prev) =>
                                  prev?.sectionId === block.id && prev?.atIndex === childIndex
                                    ? null
                                    : { sectionId: block.id, atIndex: childIndex }
                                )
                              }}
                            >
                              +
                            </div>
                            {addMenu?.sectionId === block.id && addMenu?.atIndex === childIndex && (
                              <div ref={menuRef} className={styles.addMenu}>
                                <div className={styles.addMenuTitle}>Add block</div>
                                {CONTENT_BLOCK_TYPES.map(({ type, label }) => (
                                  <button
                                    key={type}
                                    type="button"
                                    className={styles.addMenuBtn}
                                    onClick={() => handleAddBlock(block.id, childIndex, type)}
                                  >
                                    {label}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                          <div
                            className={styles.columnsRow}
                            style={{ gridTemplateColumns: `repeat(${colCount}, 1fr)` }}
                          >
                            {colIds.map((cid, colIndex) => {
                              const colChild = doc.blocks[cid]
                              const showColMenu =
                                addColumnsBlockMenu?.columnsBlockId === colBlock.id &&
                                addColumnsBlockMenu?.columnIndex === colIndex
                              return (
                                <div key={cid} className={styles.columnCell}>
                                  <div className={styles.dropZoneWithMenu}>
                                    <div
                                      className={styles.dropZoneSmall}
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        setAddColumnsBlockMenu((prev) =>
                                          prev?.columnsBlockId === colBlock.id && prev?.columnIndex === colIndex
                                            ? null
                                            : { columnsBlockId: colBlock.id, columnIndex: colIndex }
                                        )
                                      }}
                                    >
                                      +
                                    </div>
                                    {showColMenu && (
                                      <div ref={menuRef} className={styles.addMenu}>
                                        <div className={styles.addMenuTitle}>Add / replace block</div>
                                        {CONTENT_BLOCK_TYPES.map(({ type, label }) => (
                                          <button
                                            key={type}
                                            type="button"
                                            className={styles.addMenuBtn}
                                            onClick={() =>
                                              handleAddBlockToColumnsBlock(colBlock.id, colIndex, type)
                                            }
                                          >
                                            {label}
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                  {colChild ? (
                                    <div
                                      className={`${styles.block} ${selectedId === colChild.id ? styles.selected : ''}`}
                                      style={
                                        colChild.type === 'text'
                                          ? { textAlign: (colChild as TextBlock).textAlign ?? 'left' }
                                          : undefined
                                      }
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        onSelect(colChild.id)
                                      }}
                                    >
                                      {colChild.type === 'text' && (
                                        <span className={styles.blockPreview}>
                                          {(colChild as TextBlock).content.slice(0, 30)}
                                          {(colChild as TextBlock).content.length > 30 ? '…' : ''}
                                        </span>
                                      )}
                                      {colChild.type === 'image' && (
                                        <ImageBlockPreview
                                        block={colChild as ImageBlock}
                                        onUpdateOverlay={onUpdateBlock ? (u) => onUpdateBlock(colChild.id, u) : undefined}
                                      />
                                      )}
                                      {colChild.type === 'button' && (
                                        <span className={styles.blockPreview}>
                                          🔘 {(colChild as ButtonBlock).label}
                                        </span>
                                      )}
                                      {colChild.type === 'divider' && (
                                        <span className={styles.blockPreview}>—</span>
                                      )}
                                      {colChild.type === 'spacer' && (
                                        <span className={styles.blockPreview}>
                                          ↕ {(colChild as SpacerBlock).height}px
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <div className={styles.columnPlaceholder}>Column {colIndex + 1}</div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )
                    }
                    const showMenu = addMenu?.sectionId === block.id && addMenu?.atIndex === childIndex
                    return (
                      <div key={child.id} className={styles.blockRow}>
                        <div className={styles.dropZoneWithMenu}>
                          <div
                            className={styles.dropZoneSmall}
                            onDragOver={handleDragOver}
                            onDragEnter={handleDragEnter}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDropInSection(e, block.id, childIndex)}
                            onClick={(e) => {
                              e.stopPropagation()
                              setAddMenu((prev) =>
                                prev?.sectionId === block.id && prev?.atIndex === childIndex
                                  ? null
                                  : { sectionId: block.id, atIndex: childIndex }
                              )
                            }}
                          >
                            +
                          </div>
                          {showMenu && (
                            <div ref={menuRef} className={styles.addMenu}>
                              <div className={styles.addMenuTitle}>Add block</div>
                              {CONTENT_BLOCK_TYPES.map(({ type, label }) => (
                                <button
                                  key={type}
                                  type="button"
                                  className={styles.addMenuBtn}
                                  onClick={() => handleAddBlock(block.id, childIndex, type)}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        <div
                          className={`${styles.block} ${selectedId === child.id ? styles.selected : ''}`}
                          style={
                            child.type === 'text'
                              ? { textAlign: (child as TextBlock).textAlign ?? 'left' }
                              : undefined
                          }
                          onClick={(e) => {
                            e.stopPropagation()
                            onSelect(child.id)
                          }}
                        >
                          {child.type === 'text' && (
                            <span className={styles.blockPreview}>
                              {(child as TextBlock).content.slice(0, 50)}
                              {(child as TextBlock).content.length > 50 ? '…' : ''}
                            </span>
                          )}
                          {child.type === 'image' && (
                              <ImageBlockPreview
                                block={child as ImageBlock}
                                onUpdateOverlay={onUpdateBlock ? (u) => onUpdateBlock(child.id, u) : undefined}
                              />
                            )}
                          {child.type === 'button' && (
                            <span className={styles.blockPreview}>🔘 {(child as ButtonBlock).label}</span>
                          )}
                          {child.type === 'divider' && <span className={styles.blockPreview}>— Divider</span>}
                          {child.type === 'spacer' && (
                            <span className={styles.blockPreview}>↕ Spacer {(child as SpacerBlock).height}px</span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                  <div className={styles.dropZoneWithMenu}>
                    <div
                      className={styles.dropZoneSmall}
                      onDragOver={handleDragOver}
                      onDragEnter={handleDragEnter}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDropInSection(e, block.id, children.length)}
                      onClick={(e) => {
                        e.stopPropagation()
                        setAddMenu((prev) =>
                          prev?.sectionId === block.id && prev?.atIndex === children.length
                            ? null
                            : { sectionId: block.id, atIndex: children.length }
                        )
                      }}
                    >
                      +
                    </div>
                    {addMenu?.sectionId === block.id && addMenu?.atIndex === children.length && (
                      <div ref={menuRef} className={styles.addMenu}>
                        <div className={styles.addMenuTitle}>Add block</div>
                        {CONTENT_BLOCK_TYPES.map(({ type, label }) => (
                          <button
                            key={type}
                            type="button"
                            className={styles.addMenuBtn}
                            onClick={() => handleAddBlock(block.id, children.length, type)}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )
      })}
      <div
        className={styles.dropZoneLast}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDrop={(e) => handleDropRoot(e, doc.rootBlockIds.length)}
      >
        <span>Drop section here or add:</span>
        <div className={styles.layoutButtons}>
          <button
            type="button"
            className={styles.layoutBtn}
            onClick={(e) => {
              e.stopPropagation()
              onDropSection(doc.rootBlockIds.length, 1)
            }}
          >
            1 col
          </button>
          <button
            type="button"
            className={styles.layoutBtn}
            onClick={(e) => {
              e.stopPropagation()
              onDropSection(doc.rootBlockIds.length, 2)
            }}
          >
            2 col
          </button>
          <button
            type="button"
            className={styles.layoutBtn}
            onClick={(e) => {
              e.stopPropagation()
              onDropSection(doc.rootBlockIds.length, 3)
            }}
          >
            3 col
          </button>
          <button
            type="button"
            className={styles.layoutBtn}
            onClick={(e) => {
              e.stopPropagation()
              onDropSection(doc.rootBlockIds.length, 4)
            }}
          >
            4 col
          </button>
        </div>
      </div>
    </div>
  )
}
