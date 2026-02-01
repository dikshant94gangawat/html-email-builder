import { useState, useEffect, useRef } from 'react'
import type {
  Block,
  TextBlock,
  SectionBlock,
  ImageBlock,
  ButtonBlock,
  DividerBlock,
  SpacerBlock,
} from '../types/schema'
import { compressImageFile } from '../utils/imageCompress'
import styles from './PropertiesPanel.module.css'

interface PropertiesPanelProps {
  block: Block | null
  onUpdate: (id: string, updates: Partial<Block>) => void
  onDelete: (id: string) => void
}

type PaddingLike = Partial<{ top: number; right: number; bottom: number; left: number }>
type TextAlignValue = 'left' | 'center' | 'right'

function parseTextAlign(v: unknown): TextAlignValue {
  if (v === 'center' || v === 'right') return v
  return 'left'
}

const FONT_FAMILIES = [
  { value: '', label: 'Default' },
  { value: 'Arial, Helvetica, sans-serif', label: 'Arial' },
  { value: 'Georgia, serif', label: 'Georgia' },
  { value: 'Times New Roman, Times, serif', label: 'Times New Roman' },
  { value: 'Verdana, Geneva, sans-serif', label: 'Verdana' },
  { value: 'Trebuchet MS, sans-serif', label: 'Trebuchet MS' },
  { value: 'Courier New, Courier, monospace', label: 'Courier New' },
]

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={styles.card}>
      <h4 className={styles.cardTitle}>{title}</h4>
      {children}
    </div>
  )
}

export function PropertiesPanel({ block, onUpdate, onDelete }: PropertiesPanelProps) {
  const [formState, setFormState] = useState<Partial<Block> | null>(null)
  const formRef = useRef<Partial<Block> | null>(null)

  useEffect(() => {
    if (block) {
      setFormState({ ...block })
    } else {
      setFormState(null)
    }
  }, [block?.id])

  if (!block) {
    return (
      <div className={styles.panel}>
        <div className={styles.header}>
          <h3 className={styles.title}>Properties</h3>
          <p className={styles.subtitle}>Authoring panel</p>
        </div>
        <p className={styles.empty}>Select a block to edit its properties.</p>
      </div>
    )
  }

  const form = formState ?? block
  formRef.current = form
  const setForm = (updates: Partial<Block>) =>
    setFormState((prev) => (prev ? { ...prev, ...updates } : { ...block, ...updates }))

  const apply = () => {
    const data = formRef.current ?? form ?? block
    if (block.type === 'text') {
      const f = data as Partial<TextBlock>
      const b = block as TextBlock
      onUpdate(block.id, {
        content: f.content ?? b.content,
        textColor: f.textColor ?? b.textColor,
        backgroundColor: f.backgroundColor !== undefined ? f.backgroundColor : b.backgroundColor,
        fontSize: f.fontSize ?? b.fontSize,
        lineHeight: f.lineHeight ?? b.lineHeight,
        textAlign: parseTextAlign(f.textAlign ?? b.textAlign),
        fontFamily: f.fontFamily !== undefined ? f.fontFamily : b.fontFamily,
        fontWeight: f.fontWeight ?? b.fontWeight,
        letterSpacing: f.letterSpacing !== undefined ? f.letterSpacing : b.letterSpacing,
        textDecoration: f.textDecoration ?? b.textDecoration,
        padding: f.padding ?? b.padding,
        border: f.border ?? b.border,
      })
    } else if (block.type === 'section') {
      onUpdate(block.id, {
        padding: (data as SectionBlock).padding ?? (block as SectionBlock).padding,
        backgroundColor: (data as SectionBlock).backgroundColor ?? (block as SectionBlock).backgroundColor,
      })
    } else if (block.type === 'image') {
      onUpdate(block.id, data as Partial<ImageBlock>)
    } else if (block.type === 'button') {
      onUpdate(block.id, data as Partial<ButtonBlock>)
    } else if (block.type === 'divider') {
      onUpdate(block.id, {
        padding: (data as DividerBlock).padding ?? (block as DividerBlock).padding,
        border: (data as DividerBlock).border ?? (block as DividerBlock).border,
      })
    } else if (block.type === 'spacer') {
      onUpdate(block.id, { height: (data as SpacerBlock).height ?? (block as SpacerBlock).height })
    } else {
      onUpdate(block.id, data)
    }
  }

  const reset = () => setFormState({ ...block })

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h3 className={styles.title}>Properties</h3>
        <p className={styles.subtitle}>Edit block settings</p>
        <span className={styles.typeBadge}>{block.type}</span>
      </div>

      <div className={styles.scrollArea}>
        {/* Section */}
        {block.type === 'section' && (
          <>
            <Card title="Background">
              <div className={styles.section}>
                <label className={styles.label}>Color</label>
                <div className={styles.colorRow}>
                  <input
                    type="color"
                    value={(form as SectionBlock).backgroundColor ?? '#ffffff'}
                    onChange={(e) => setForm({ backgroundColor: e.target.value })}
                    className={styles.color}
                  />
                  <input
                    type="text"
                    value={(form as SectionBlock).backgroundColor ?? '#ffffff'}
                    onChange={(e) => setForm({ backgroundColor: e.target.value })}
                    className={`${styles.text} ${styles.colorInput}`}
                  />
                </div>
              </div>
              <PaddingFields padding={(form as SectionBlock).padding} onChange={(p) => setForm({ padding: p })} />
            </Card>
          </>
        )}

        {/* Text — full authoring */}
        {block.type === 'text' && (
          <>
            <Card title="Content">
              <div className={styles.section}>
                <label className={styles.label}>Body text</label>
                <textarea
                  value={(form as TextBlock).content ?? ''}
                  onChange={(e) => setForm({ content: e.target.value })}
                  className={styles.textarea}
                  rows={5}
                  placeholder="Enter your text…"
                />
              </div>
            </Card>
            <Card title="Typography">
              <div className={styles.section}>
                <label className={styles.label}>Font family</label>
                <select
                  value={(form as TextBlock).fontFamily ?? ''}
                  onChange={(e) => setForm({ fontFamily: e.target.value || undefined })}
                  className={styles.select}
                >
                  {FONT_FAMILIES.map((opt) => (
                    <option key={opt.value || 'default'} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className={styles.row}>
                <div className={styles.section}>
                  <label className={styles.label}>Size (px)</label>
                  <input
                    type="number"
                    min={10}
                    max={48}
                    value={(form as TextBlock).fontSize ?? 16}
                    onChange={(e) => setForm({ fontSize: parseInt(e.target.value, 10) || 16 })}
                    className={styles.input}
                  />
                </div>
                <div className={styles.section}>
                  <label className={styles.label}>Line height (px)</label>
                  <input
                    type="number"
                    min={14}
                    max={56}
                    value={(form as TextBlock).lineHeight ?? 24}
                    onChange={(e) => setForm({ lineHeight: parseInt(e.target.value, 10) || 24 })}
                    className={styles.input}
                  />
                </div>
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Weight</label>
                <div className={styles.toggleGroup}>
                  {(['normal', 'bold'] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      className={`${styles.toggleBtn} ${(form as TextBlock).fontWeight === w ? styles.toggleBtnActive : ''}`}
                      onClick={() => setForm({ fontWeight: w })}
                    >
                      {w === 'bold' ? 'Bold' : 'Normal'}
                    </button>
                  ))}
                </div>
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Letter spacing (px)</label>
                <input
                  type="number"
                  min={-2}
                  max={8}
                  value={(form as TextBlock).letterSpacing ?? 0}
                  onChange={(e) => setForm({ letterSpacing: parseInt(e.target.value, 10) || 0 })}
                  className={styles.input}
                />
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Decoration</label>
                <div className={styles.toggleGroup}>
                  {(['none', 'underline', 'line-through'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={`${styles.toggleBtn} ${(form as TextBlock).textDecoration === d ? styles.toggleBtnActive : ''}`}
                      onClick={() => setForm({ textDecoration: d })}
                    >
                      {d === 'none' ? 'None' : d === 'underline' ? 'Underline' : 'Strike'}
                    </button>
                  ))}
                </div>
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Align</label>
                <select
                  value={(form as TextBlock).textAlign ?? 'left'}
                  onChange={(e) => setForm({ textAlign: e.target.value as TextAlignValue })}
                  className={styles.select}
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>
            </Card>
            <Card title="Colors">
              <div className={styles.section}>
                <label className={styles.label}>Text color</label>
                <div className={styles.colorRow}>
                  <input
                    type="color"
                    value={(form as TextBlock).textColor ?? '#333333'}
                    onChange={(e) => setForm({ textColor: e.target.value })}
                    className={styles.color}
                  />
                  <input
                    type="text"
                    value={(form as TextBlock).textColor ?? '#333333'}
                    onChange={(e) => setForm({ textColor: e.target.value })}
                    className={`${styles.text} ${styles.colorInput}`}
                  />
                </div>
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Background</label>
                <div className={styles.colorRow}>
                  <input
                    type="color"
                    value={(form as TextBlock).backgroundColor ?? '#ffffff'}
                    onChange={(e) => setForm({ backgroundColor: e.target.value })}
                    className={styles.color}
                  />
                  <input
                    type="text"
                    value={(form as TextBlock).backgroundColor ?? ''}
                    onChange={(e) => setForm({ backgroundColor: e.target.value || undefined })}
                    className={`${styles.text} ${styles.colorInput}`}
                    placeholder="Transparent"
                  />
                </div>
              </div>
            </Card>
            <Card title="Border">
              <BorderFields border={(form as TextBlock).border} onChange={(b) => setForm({ border: b })} />
            </Card>
            <Card title="Spacing">
              <PaddingFields padding={(form as TextBlock).padding} onChange={(p) => setForm({ padding: p })} />
            </Card>
          </>
        )}

        {/* Image — full authoring */}
        {block.type === 'image' && (
          <>
            <Card title="Image">
              <div className={styles.section}>
                <label className={styles.label}>URL or upload</label>
                <input
                  type="text"
                  value={(form as ImageBlock).src ?? ''}
                  onChange={(e) => setForm({ src: e.target.value })}
                  className={styles.text}
                  placeholder="https://… or upload below"
                />
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Image path in export</label>
                <input
                  type="text"
                  value={(form as ImageBlock).imagePath ?? ''}
                  onChange={(e) => setForm({ imagePath: e.target.value || undefined })}
                  className={styles.text}
                  placeholder="Auto from filename (e.g. hero.jpg) or set path"
                />
                <span className={styles.hint}>Used as src in exported HTML. Set automatically when you upload; edit for a path like images/hero.jpg</span>
              </div>
              <div className={styles.section}>
                <div className={styles.fileWrap}>
                  <input
                    type="file"
                    accept="image/*"
                    className={styles.fileInput}
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      e.target.value = ''
                      const fileName = file.name || 'image.jpg'
                      compressImageFile(file)
                        .then((dataUrl) => setForm({ src: dataUrl, imagePath: fileName }))
                        .catch(() => setForm({ src: '', imagePath: undefined }))
                    }}
                  />
                  <span className={styles.fileHint}>Resized to 600px max, saved as JPEG for shorter code. For minimal code size use an image URL instead. Click Apply to save.</span>
                </div>
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Alt text</label>
                <input
                  type="text"
                  value={(form as ImageBlock).alt ?? ''}
                  onChange={(e) => setForm({ alt: e.target.value })}
                  className={styles.text}
                  placeholder="Describe the image"
                />
              </div>
            </Card>
            <Card title="Link">
              <div className={styles.section}>
                <label className={styles.label}>Click-through URL</label>
                <input
                  type="text"
                  value={(form as ImageBlock).href ?? ''}
                  onChange={(e) => setForm({ href: e.target.value || undefined })}
                  className={styles.text}
                  placeholder="Optional"
                />
              </div>
            </Card>
            <Card title="Dimensions">
              <div className={styles.row}>
                <div className={styles.section}>
                  <label className={styles.label}>Width (px)</label>
                  <input
                    type="number"
                    min={1}
                    value={(form as ImageBlock).width ?? 600}
                    onChange={(e) => setForm({ width: parseInt(e.target.value, 10) || 600 })}
                    className={styles.input}
                  />
                </div>
                <div className={styles.section}>
                  <label className={styles.label}>Height (px)</label>
                  <input
                    type="number"
                    min={1}
                    value={(form as ImageBlock).height ?? 200}
                    onChange={(e) => setForm({ height: parseInt(e.target.value, 10) || 200 })}
                    className={styles.input}
                  />
                </div>
              </div>
            </Card>
            <Card title="Style">
              <div className={styles.section}>
                <label className={styles.label}>Align</label>
                <select
                  value={(form as ImageBlock).align ?? 'left'}
                  onChange={(e) => setForm({ align: e.target.value as TextAlignValue })}
                  className={styles.select}
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Object fit</label>
                <select
                  value={(form as ImageBlock).objectFit ?? 'cover'}
                  onChange={(e) => setForm({ objectFit: e.target.value as 'cover' | 'contain' | 'fill' })}
                  className={styles.select}
                >
                  <option value="cover">Cover</option>
                  <option value="contain">Contain</option>
                  <option value="fill">Fill</option>
                </select>
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Border radius (px)</label>
                <input
                  type="number"
                  min={0}
                  max={24}
                  value={(form as ImageBlock).borderRadius ?? 0}
                  onChange={(e) => setForm({ borderRadius: parseInt(e.target.value, 10) || 0 })}
                  className={styles.input}
                />
              </div>
              <BorderFields border={(form as ImageBlock).border} onChange={(b) => setForm({ border: b })} />
            </Card>
            <Card title="Text on image">
              <div className={styles.section}>
                <label className={styles.label}>Overlay text</label>
                <input
                  type="text"
                  value={(form as ImageBlock).overlayText ?? ''}
                  onChange={(e) => setForm({ overlayText: e.target.value || undefined })}
                  className={styles.text}
                  placeholder="Text to show on top of image"
                />
              </div>
              <p className={styles.hint}>Drag the overlay on the canvas to move it.</p>
              <div className={styles.section}>
                <label className={styles.label}>Position preset</label>
                <select
                  value={(form as ImageBlock).overlayPosition ?? 'bottom'}
                  onChange={(e) => setForm({ overlayPosition: e.target.value as 'top' | 'center' | 'bottom' })}
                  className={styles.select}
                >
                  <option value="top">Top</option>
                  <option value="center">Center</option>
                  <option value="bottom">Bottom</option>
                </select>
              </div>
              <div className={styles.row}>
                <div className={styles.section}>
                  <label className={styles.label}>X (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={(form as ImageBlock).overlayX ?? ''}
                    onChange={(e) => setForm({ overlayX: e.target.value === '' ? undefined : Math.max(0, Math.min(100, Number(e.target.value))) })}
                    className={styles.input}
                    placeholder="—"
                  />
                </div>
                <div className={styles.section}>
                  <label className={styles.label}>Y (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={(form as ImageBlock).overlayY ?? ''}
                    onChange={(e) => setForm({ overlayY: e.target.value === '' ? undefined : Math.max(0, Math.min(100, Number(e.target.value))) })}
                    className={styles.input}
                    placeholder="—"
                  />
                </div>
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Text color</label>
                <input
                  type="text"
                  value={(form as ImageBlock).overlayTextColor ?? '#ffffff'}
                  onChange={(e) => setForm({ overlayTextColor: e.target.value || undefined })}
                  className={styles.text}
                  placeholder="#ffffff"
                />
              </div>
            </Card>
            <Card title="Overlay text style">
              <div className={styles.section}>
                <label className={styles.label}>Font size (px)</label>
                <input
                  type="number"
                  min={8}
                  max={72}
                  value={(form as ImageBlock).overlayFontSize ?? 12}
                  onChange={(e) => setForm({ overlayFontSize: parseInt(e.target.value, 10) || 12 })}
                  className={styles.input}
                />
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Font family</label>
                <select
                  value={(form as ImageBlock).overlayFontFamily ?? ''}
                  onChange={(e) => setForm({ overlayFontFamily: e.target.value || undefined })}
                  className={styles.select}
                >
                  {FONT_FAMILIES.map((f) => (
                    <option key={f.value || 'default'} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Font weight</label>
                <select
                  value={(form as ImageBlock).overlayFontWeight ?? 'normal'}
                  onChange={(e) => setForm({ overlayFontWeight: e.target.value as 'normal' | 'bold' })}
                  className={styles.select}
                >
                  <option value="normal">Normal</option>
                  <option value="bold">Bold</option>
                </select>
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Text align</label>
                <select
                  value={(form as ImageBlock).overlayTextAlign ?? 'center'}
                  onChange={(e) => setForm({ overlayTextAlign: e.target.value as 'left' | 'center' | 'right' })}
                  className={styles.select}
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Letter spacing (px)</label>
                <input
                  type="number"
                  value={(form as ImageBlock).overlayLetterSpacing ?? ''}
                  onChange={(e) => setForm({ overlayLetterSpacing: e.target.value === '' ? undefined : Number(e.target.value) })}
                  className={styles.input}
                  placeholder="Default"
                />
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Text decoration</label>
                <select
                  value={(form as ImageBlock).overlayTextDecoration ?? 'none'}
                  onChange={(e) => setForm({ overlayTextDecoration: e.target.value as 'none' | 'underline' | 'line-through' })}
                  className={styles.select}
                >
                  <option value="none">None</option>
                  <option value="underline">Underline</option>
                  <option value="line-through">Line-through</option>
                </select>
              </div>
            </Card>
            <Card title="Caption">
              <div className={styles.section}>
                <label className={styles.label}>Caption below image</label>
                <input
                  type="text"
                  value={(form as ImageBlock).caption ?? ''}
                  onChange={(e) => setForm({ caption: e.target.value || undefined })}
                  className={styles.text}
                  placeholder="Optional"
                />
              </div>
            </Card>
            <Card title="Spacing">
              <PaddingFields padding={(form as ImageBlock).padding} onChange={(p) => setForm({ padding: p })} />
            </Card>
          </>
        )}

        {/* Button */}
        {block.type === 'button' && (
          <>
            <Card title="Button">
              <div className={styles.section}>
                <label className={styles.label}>Label</label>
                <input
                  type="text"
                  value={(form as ButtonBlock).label ?? ''}
                  onChange={(e) => setForm({ label: e.target.value })}
                  className={styles.text}
                />
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Link (href)</label>
                <input
                  type="text"
                  value={(form as ButtonBlock).href ?? ''}
                  onChange={(e) => setForm({ href: e.target.value })}
                  className={styles.text}
                />
              </div>
            </Card>
            <Card title="Style">
              <div className={styles.row}>
                <div className={styles.section}>
                  <label className={styles.label}>Bg color</label>
                  <input
                    type="color"
                    value={(form as ButtonBlock).backgroundColor ?? '#2563eb'}
                    onChange={(e) => setForm({ backgroundColor: e.target.value })}
                    className={styles.color}
                  />
                </div>
                <div className={styles.section}>
                  <label className={styles.label}>Text color</label>
                  <input
                    type="color"
                    value={(form as ButtonBlock).textColor ?? '#ffffff'}
                    onChange={(e) => setForm({ textColor: e.target.value })}
                    className={styles.color}
                  />
                </div>
              </div>
              <div className={styles.row}>
                <div className={styles.section}>
                  <label className={styles.label}>Font size</label>
                  <input
                    type="number"
                    min={10}
                    max={24}
                    value={(form as ButtonBlock).fontSize ?? 16}
                    onChange={(e) => setForm({ fontSize: parseInt(e.target.value, 10) || 16 })}
                    className={styles.input}
                  />
                </div>
                <div className={styles.section}>
                  <label className={styles.label}>Radius (px)</label>
                  <input
                    type="number"
                    min={0}
                    max={24}
                    value={(form as ButtonBlock).borderRadius ?? 6}
                    onChange={(e) => setForm({ borderRadius: parseInt(e.target.value, 10) || 0 })}
                    className={styles.input}
                  />
                </div>
              </div>
              <div className={styles.section}>
                <label className={styles.label}>Align</label>
                <select
                  value={(form as ButtonBlock).align ?? 'center'}
                  onChange={(e) => setForm({ align: e.target.value as TextAlignValue })}
                  className={styles.select}
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>
              <PaddingFields padding={(form as ButtonBlock).padding} onChange={(p) => setForm({ padding: p })} />
            </Card>
          </>
        )}

        {/* Divider */}
        {block.type === 'divider' && (
          <Card title="Divider">
            <div className={styles.section}>
              <label className={styles.label}>Line color</label>
              <div className={styles.colorRow}>
                <input
                  type="color"
                  value={(form as DividerBlock).border?.color ?? '#e0e0e0'}
                  onChange={(e) =>
                    setForm({
                      border: { ...(form as DividerBlock).border, color: e.target.value, width: 1, style: 'solid' },
                    })
                  }
                  className={styles.color}
                />
                <input
                  type="text"
                  value={(form as DividerBlock).border?.color ?? '#e0e0e0'}
                  onChange={(e) =>
                    setForm({
                      border: { ...(form as DividerBlock).border, color: e.target.value, width: 1, style: 'solid' },
                    })
                  }
                  className={`${styles.text} ${styles.colorInput}`}
                />
              </div>
            </div>
            <PaddingFields padding={(form as DividerBlock).padding} onChange={(p) => setForm({ padding: p })} />
          </Card>
        )}

        {/* Spacer */}
        {block.type === 'spacer' && (
          <Card title="Spacer">
            <div className={styles.section}>
              <label className={styles.label}>Height (px)</label>
              <input
                type="number"
                min={8}
                max={200}
                value={(form as SpacerBlock).height ?? 24}
                onChange={(e) => setForm({ height: parseInt(e.target.value, 10) || 24 })}
                className={styles.input}
              />
            </div>
          </Card>
        )}
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.applyBtn} onClick={apply}>
          Apply changes
        </button>
        <button type="button" className={styles.resetBtn} onClick={reset}>
          Reset
        </button>
        <button type="button" className={styles.deleteBtn} onClick={() => onDelete(block.id)}>
          Delete block
        </button>
      </div>
    </div>
  )
}

function PaddingFields({
  padding,
  onChange,
}: {
  padding?: PaddingLike
  onChange: (p: PaddingLike) => void
}) {
  const t = padding?.top ?? 16
  const r = padding?.right ?? 24
  const b = padding?.bottom ?? 16
  const l = padding?.left ?? 24
  const full = { top: t, right: r, bottom: b, left: l }
  return (
    <div className={styles.section}>
      <label className={styles.label}>Padding (px)</label>
      <div className={styles.paddingGrid}>
        <input
          type="number"
          min={0}
          placeholder="Top"
          value={t}
          onChange={(e) => onChange({ ...full, top: parseInt(e.target.value, 10) || 0 })}
          className={styles.input}
        />
        <input
          type="number"
          min={0}
          placeholder="Right"
          value={r}
          onChange={(e) => onChange({ ...full, right: parseInt(e.target.value, 10) || 0 })}
          className={styles.input}
        />
        <input
          type="number"
          min={0}
          placeholder="Bottom"
          value={b}
          onChange={(e) => onChange({ ...full, bottom: parseInt(e.target.value, 10) || 0 })}
          className={styles.input}
        />
        <input
          type="number"
          min={0}
          placeholder="Left"
          value={l}
          onChange={(e) => onChange({ ...full, left: parseInt(e.target.value, 10) || 0 })}
          className={styles.input}
        />
      </div>
    </div>
  )
}

function BorderFields({
  border,
  onChange,
}: {
  border?: Partial<{ width: number; style: 'solid' | 'none'; color: string }>
  onChange: (b: Partial<{ width: number; style: 'solid' | 'none'; color: string }>) => void
}) {
  const w = border?.width ?? 1
  const color = border?.color ?? '#e0e0e0'
  const style = border?.style ?? 'solid'
  return (
    <>
      <div className={styles.row}>
        <div className={styles.section}>
          <label className={styles.label}>Width (px)</label>
          <input
            type="number"
            min={0}
            max={8}
            value={w}
            onChange={(e) => onChange({ ...border, width: parseInt(e.target.value, 10) || 0 })}
            className={styles.input}
          />
        </div>
        <div className={styles.section}>
          <label className={styles.label}>Style</label>
          <select
            value={style}
            onChange={(e) => onChange({ ...border, style: e.target.value as 'solid' | 'none' })}
            className={styles.select}
          >
            <option value="solid">Solid</option>
            <option value="none">None</option>
          </select>
        </div>
      </div>
      <div className={styles.section}>
        <label className={styles.label}>Color</label>
        <div className={styles.colorRow}>
          <input
            type="color"
            value={color}
            onChange={(e) => onChange({ ...border, color: e.target.value })}
            className={styles.color}
          />
          <input
            type="text"
            value={color}
            onChange={(e) => onChange({ ...border, color: e.target.value })}
            className={`${styles.text} ${styles.colorInput}`}
          />
        </div>
      </div>
    </>
  )
}
