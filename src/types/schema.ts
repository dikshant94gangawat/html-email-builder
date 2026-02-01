/**
 * HTML Email Builder - Block Data Schema
 * Section → Columns → Content hierarchy. Email-safe: tables + inline styles only.
 */

export type BlockType =
  | 'section'
  | 'columns'
  | 'text'
  | 'image'
  | 'button'
  | 'divider'
  | 'spacer'

export type TextAlign = 'left' | 'center' | 'right'

/** Shared padding (inline style friendly; no margin collapse) */
export interface Padding {
  top: number
  right: number
  bottom: number
  left: number
}

/** Border for email: 1px solid is widely supported */
export interface Border {
  width: number
  style: 'solid' | 'none'
  color: string
}

/** Base props common to many blocks */
export interface BlockStyleProps {
  padding?: Partial<Padding>
  backgroundColor?: string
  textColor?: string
  fontSize?: number
  lineHeight?: number
  textAlign?: TextAlign
  border?: Partial<Border>
}

/** Section: wrapper table; layout 1 = single column (children), 2–4 = multi-column (columnIds) */
export interface SectionBlock {
  id: string
  type: 'section'
  layout?: 1 | 2 | 3 | 4 // default 1
  padding?: Partial<Padding>
  backgroundColor?: string
  children: string[] // block ids when layout 1
  columnIds?: string[] // one block id per column when layout 2, 3, or 4
}

/** Columns: 1–4 columns, each cell holds content block id */
export interface ColumnsBlock {
  id: string
  type: 'columns'
  columnCount: 1 | 2 | 3 | 4
  columnIds: string[]
  padding?: Partial<Padding>
  backgroundColor?: string
}

export type FontWeight = 'normal' | 'bold'
export type TextDecoration = 'none' | 'underline' | 'line-through'
export type ObjectFit = 'cover' | 'contain' | 'fill'

/** Text block */
export interface TextBlock {
  id: string
  type: 'text'
  content: string
  padding?: Partial<Padding>
  backgroundColor?: string
  textColor?: string
  fontSize?: number
  lineHeight?: number
  textAlign?: TextAlign
  fontFamily?: string
  fontWeight?: FontWeight
  letterSpacing?: number
  textDecoration?: TextDecoration
  border?: Partial<Border>
}

/** Vertical position for text overlay on image */
export type OverlayPosition = 'top' | 'center' | 'bottom'

/** Image: wrapped in <td>, width/height for email clients; optional text overlay */
export interface ImageBlock {
  id: string
  type: 'image'
  src: string
  /** Path used in exported HTML (e.g. filename from upload or relative path). When set, used instead of deriving from src. */
  imagePath?: string
  alt: string
  href?: string
  width?: number
  height?: number
  padding?: Partial<Padding>
  backgroundColor?: string
  align?: TextAlign
  border?: Partial<Border>
  borderRadius?: number
  caption?: string
  objectFit?: ObjectFit
  /** Text displayed on top of the image */
  overlayText?: string
  overlayPosition?: OverlayPosition
  overlayTextColor?: string
  /** Draggable position (0–100 %); when set, overrides overlayPosition */
  overlayX?: number
  overlayY?: number
  /** Overlay text style */
  overlayFontSize?: number
  overlayFontFamily?: string
  overlayFontWeight?: FontWeight
  overlayTextAlign?: TextAlign
  overlayLetterSpacing?: number
  overlayTextDecoration?: TextDecoration
}

/** Button: table-based for compatibility (VML optional later) */
export interface ButtonBlock {
  id: string
  type: 'button'
  label: string
  href: string
  padding?: Partial<Padding>
  backgroundColor?: string
  textColor?: string
  fontSize?: number
  borderRadius?: number // rendered via nested table
  align?: TextAlign
}

/** Divider: single row, border-bottom on td */
export interface DividerBlock {
  id: string
  type: 'divider'
  padding?: Partial<Padding>
  border?: Partial<Border>
}

/** Spacer: fixed height row */
export interface SpacerBlock {
  id: string
  type: 'spacer'
  height: number
}

export type ContentBlock =
  | TextBlock
  | ImageBlock
  | ButtonBlock
  | DividerBlock
  | SpacerBlock

export type Block = SectionBlock | ColumnsBlock | ContentBlock

export interface EmailDocument {
  rootBlockIds: string[]
  blocks: Record<string, Block>
}

export const defaultPadding: Padding = { top: 16, right: 24, bottom: 16, left: 24 }
export const defaultBorder: Border = { width: 1, style: 'solid', color: '#e0e0e0' }
