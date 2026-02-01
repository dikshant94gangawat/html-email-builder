import type { BlockType } from '../types/schema'
import styles from './BlockPalette.module.css'

const LAYOUTS: { layout: 1 | 2 | 3 | 4; label: string }[] = [
  { layout: 1, label: '1 column' },
  { layout: 2, label: '2 columns' },
  { layout: 3, label: '3 columns' },
  { layout: 4, label: '4 columns' },
]

const BLOCKS: { type: BlockType; label: string }[] = [
  { type: 'text', label: 'Text' },
  { type: 'image', label: 'Image' },
  { type: 'button', label: 'Button' },
  { type: 'divider', label: 'Divider' },
  { type: 'spacer', label: 'Spacer' },
]

interface BlockPaletteProps {
  onDragStart?: (type: BlockType) => void
}

export function BlockPalette({ onDragStart: _onDragStart }: BlockPaletteProps) {
  return (
    <div className={styles.palette}>
      <h3 className={styles.title}>Blocks</h3>
      <p className={styles.hint}>Drag onto canvas</p>
      <div className={styles.layoutGroup}>
        <span className={styles.groupLabel}>Layout</span>
        {LAYOUTS.map(({ layout, label }) => (
          <div
            key={layout}
            className={styles.block}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/block-type', 'section')
              e.dataTransfer.setData('application/section-layout', String(layout))
              e.dataTransfer.setData('text/plain', `section:${layout}`)
              e.dataTransfer.effectAllowed = 'copy'
            }}
          >
            {label}
          </div>
        ))}
      </div>
      <div className={styles.contentGroup}>
        <span className={styles.groupLabel}>Content</span>
        {BLOCKS.map(({ type, label }) => (
          <div
            key={type}
            className={styles.block}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/block-type', type)
              e.dataTransfer.setData('text/plain', type)
              e.dataTransfer.effectAllowed = 'copy'
            }}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  )
}
