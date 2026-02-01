/**
 * Email-safe HTML generator.
 * Uses only table, tr, td. No div. One table per section; no nested tables.
 * Compatible: Gmail, Outlook, Yahoo, Apple Mail.
 */

import type {
  EmailDocument,
  Block,
  SectionBlock,
  ColumnsBlock,
  TextBlock,
  ImageBlock,
  ButtonBlock,
  DividerBlock,
  SpacerBlock,
  ContentBlock,
  Padding,
  Border,
} from '../types/schema'
import { defaultBorder } from '../types/schema'
import { paddingToStyle } from '../utils/padding'

const EMAIL_WIDTH = 600

function pad(p?: Partial<Padding>): string {
  return paddingToStyle(p)
}

function borderStyle(b?: Partial<Border>): string {
  if (!b || b.style === 'none') return ''
  const w = b.width ?? 1
  const c = b.color ?? '#e0e0e0'
  return `border:${w}px ${b.style ?? 'solid'} ${c};`
}

function escapeAttr(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Output only the image filename for src (e.g. "hero.jpg"), not full URL or data URL. */
function imageSrcToFileName(src: string): string {
  if (!src || !src.trim()) return 'image.jpg'
  const s = src.trim()
  if (s.startsWith('data:')) return 'image.jpg'
  try {
    const url = new URL(s)
    const path = url.pathname
    const seg = path.split('/').filter(Boolean).pop()
    return seg && /\.(jpe?g|png|gif|webp|bmp|svg)$/i.test(seg) ? seg : 'image.jpg'
  } catch {
    if (/^[^/\\]+\.(jpe?g|png|gif|webp|bmp|svg)$/i.test(s)) return s
    return 'image.jpg'
  }
}

export type ImageSrcMode = 'full' | 'filename'

/** Content only (no wrapper) – goes inside td. No div. */
function renderTextContent(block: TextBlock): string {
  return escapeHtml(block.content)
}

function getImageSrc(block: ImageBlock, imageSrcMode: ImageSrcMode): string {
  const raw = block.src?.trim() || 'image.jpg'
  if (imageSrcMode === 'filename') {
    if (block.imagePath?.trim()) return block.imagePath.trim()
    return imageSrcToFileName(raw)
  }
  return raw
}

function renderImageContent(block: ImageBlock, imageSrcMode: ImageSrcMode): string {
  const overlayText = block.overlayText?.trim()
  const overlayPos = block.overlayPosition ?? 'bottom'
  const overlayColor = block.overlayTextColor ?? '#ffffff'
  const w = block.width ?? EMAIL_WIDTH
  const minH = block.height ?? 200
  const imgSrc = getImageSrc(block, imageSrcMode)

  if (overlayText) {
    const overlayX = block.overlayX
    const overlayY = block.overlayY
    const useXY = overlayX != null && overlayY != null
    const vAlign = useXY ? 'top' : overlayPos === 'top' ? 'top' : overlayPos === 'center' ? 'middle' : 'bottom'
    const fs = block.overlayFontSize ?? 16
    const ff = block.overlayFontFamily ? `font-family:${escapeAttr(block.overlayFontFamily)};` : ''
    const fw = block.overlayFontWeight === 'bold' ? 'font-weight:bold;' : ''
    const ta = block.overlayTextAlign ? `text-align:${block.overlayTextAlign};` : 'text-align:center;'
    const ls = block.overlayLetterSpacing != null ? `letter-spacing:${block.overlayLetterSpacing}px;` : ''
    const dec =
      block.overlayTextDecoration === 'underline'
        ? 'text-decoration:underline;'
        : block.overlayTextDecoration === 'line-through'
          ? 'text-decoration:line-through;'
          : ''
    const bgUrl =
      imageSrcMode === 'filename'
        ? imgSrc
        : "url('" + String(imgSrc).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "')"
    const urlPart = imageSrcMode === 'filename' ? `url(${bgUrl})` : bgUrl
    const tableStyle = `border-collapse:collapse;width:100%;min-width:100%;min-height:${minH}px;background-image:${urlPart};background-size:cover;background-position:center;`
    const padTop = useXY ? `${overlayY}%` : '16px'
    const padLeft = useXY ? `${overlayX}%` : '24px'
    const innerTdStyle = `vertical-align:${vAlign};padding-top:${padTop};padding-left:${padLeft};padding-right:24px;padding-bottom:16px;color:${overlayColor};font-size:${fs}px;line-height:1.4;${ta}${ff}${fw}${ls}${dec}text-shadow:0 1px 2px rgba(0,0,0,0.8);`
    const inner = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="${tableStyle}"><tr><td width="100%" style="${innerTdStyle}">${escapeHtml(overlayText)}</td></tr></table>`
    return block.href ? `<a href="${escapeAttr(block.href)}" style="color:inherit;text-decoration:none;">${inner}</a>` : inner
  }

  const imgBorder = borderStyle(block.border)
  const radius = block.borderRadius != null && block.borderRadius > 0 ? `border-radius:${Math.min(block.borderRadius, 24)}px;` : ''
  const h = block.height ? ` height="${block.height}"` : ''
  const objFit = block.objectFit === 'contain' ? 'object-fit:contain;' : block.objectFit === 'fill' ? 'object-fit:fill;' : ''
  const imgStyle = ['display:block', 'max-width:100%', 'height:auto', imgBorder || 'border:0', radius, objFit].filter(Boolean).join(' ')
  const img = `<img src="${escapeAttr(imgSrc)}" alt="${escapeAttr(block.alt)}" width="${w}"${h} style="${imgStyle}">`
  return block.href ? `<a href="${escapeAttr(block.href)}" style="color:inherit;text-decoration:none;">${img}</a>` : img
}

function renderButtonContent(block: ButtonBlock): string {
  const bg = block.backgroundColor ?? '#2563eb'
  const color = block.textColor ?? '#ffffff'
  const fs = block.fontSize ?? 16
  const radius = Math.min(block.borderRadius ?? 6, 24)
  const innerStyle = `background-color:${bg};color:${color};font-size:${fs}px;text-decoration:none;padding:12px 24px;border-radius:${radius}px;display:inline-block;`
  return `<a href="${escapeAttr(block.href)}" style="${innerStyle}">${escapeHtml(block.label)}</a>`
}

/** Returns td style for the block (padding, etc.) – content goes in td. */
function contentBlockTdStyle(block: ContentBlock): string {
  switch (block.type) {
    case 'text': {
      const t = block as TextBlock
      const p = pad(t.padding)
      const bg = t.backgroundColor ? `background-color:${t.backgroundColor};` : ''
      const color = t.textColor ? `color:${t.textColor};` : ''
      const fs = t.fontSize ? `font-size:${t.fontSize}px;` : ''
      const lh = t.lineHeight ? `line-height:${t.lineHeight}px;` : ''
      const align = t.textAlign === 'center' || t.textAlign === 'right' ? t.textAlign : 'left'
      const ta = `text-align:${align};`
      const ff = t.fontFamily ? `font-family:${escapeAttr(t.fontFamily)};` : ''
      const fw = t.fontWeight === 'bold' ? 'font-weight:bold;' : ''
      const ls = t.letterSpacing != null ? `letter-spacing:${t.letterSpacing}px;` : ''
      const dec =
        t.textDecoration === 'underline'
          ? 'text-decoration:underline;'
          : t.textDecoration === 'line-through'
            ? 'text-decoration:line-through;'
            : ''
      const b = borderStyle(t.border)
      return [p, bg, color, fs, lh, ta, ff, fw, ls, dec, b].filter(Boolean).join(' ')
    }
    case 'image': {
      const i = block as ImageBlock
      const p = pad(i.padding)
      const bg = i.backgroundColor ? `background-color:${i.backgroundColor};` : ''
      const ta = i.align ? `text-align:${i.align};` : ''
      return [p, bg, ta].filter(Boolean).join(' ')
    }
    case 'button': {
      const b = block as ButtonBlock
      const p = pad(b.padding)
      const ta = b.align ? `text-align:${b.align};` : 'text-align:center;'
      return [p, ta].filter(Boolean).join(' ')
    }
    case 'divider': {
      const d = block as DividerBlock
      const p = pad(d.padding)
      const b = d.border ?? defaultBorder
      const borderBottom = `border-bottom:${b.width}px ${b.style} ${b.color};`
      return [p, borderBottom].filter(Boolean).join(' ')
    }
    case 'spacer': {
      const s = block as SpacerBlock
      const h = s.height ?? 24
      return `height:${h}px;line-height:${h}px;font-size:0;`
    }
    default:
      return ''
  }
}

function renderContentBlockInner(block: ContentBlock, imageSrcMode: ImageSrcMode): string {
  switch (block.type) {
    case 'text':
      return renderTextContent(block as TextBlock)
    case 'image':
      return renderImageContent(block as ImageBlock, imageSrcMode)
    case 'button':
      return renderButtonContent(block as ButtonBlock)
    case 'divider':
      return ''
    case 'spacer':
      return '&#160;'
    default:
      return ''
  }
}

/** One table per section. Rows are tr/td only; no nested table. */
function renderSectionTable(doc: EmailDocument, block: SectionBlock, imageSrcMode: ImageSrcMode): string {
  const sectionStyle = [pad(block.padding), block.backgroundColor ? `background-color:${block.backgroundColor};` : ''].filter(Boolean).join(' ')
  const layout = block.layout ?? 1

  if (layout === 1) {
    const rowList: string[] = []
    for (const id of block.children) {
      const b = doc.blocks[id]
      if (!b) continue
      if (b.type === 'columns') {
        const colBlock = b as ColumnsBlock
        const count = colBlock.columnCount
        const widthPct = count === 2 ? '50%' : count === 3 ? '33.33%' : '25%'
        const cells = (colBlock.columnIds ?? [])
          .slice(0, count)
          .map((cid) => {
            const cb = doc.blocks[cid]
            if (!cb) return `<td width="${widthPct}" style="width:${widthPct};vertical-align:top;${sectionStyle}"></td>`
            const inner = cb.type === 'text' || cb.type === 'image' || cb.type === 'button' || cb.type === 'divider' || cb.type === 'spacer'
              ? renderContentBlockInner(cb as ContentBlock, imageSrcMode)
              : ''
            const cellStyle = cb.type === 'text' || cb.type === 'image' || cb.type === 'button' || cb.type === 'divider' || cb.type === 'spacer'
              ? contentBlockTdStyle(cb as ContentBlock)
              : ''
            return `<td width="${widthPct}" style="width:${widthPct};vertical-align:top;${sectionStyle}${cellStyle}">${inner}</td>`
          })
          .join('')
        rowList.push(`<tr style="display:flex;">${cells}</tr>`)
        continue
      }
      const content = renderContentBlockInner(b as ContentBlock, imageSrcMode)
      const cellStyle = contentBlockTdStyle(b as ContentBlock)
      rowList.push(`<tr style="display:flex;"><td width="100%" style="width:100%;${sectionStyle}${cellStyle}">${content}</td></tr>`)
      if (b.type === 'image' && (b as ImageBlock).caption && (b as ImageBlock).caption.trim()) {
        const capStyle = `width:100%;padding:8px 0 0;font-size:13px;color:#666;text-align:${(b as ImageBlock).align ?? 'left'};${sectionStyle}`
        rowList.push(`<tr style="display:flex;"><td width="100%" style="${capStyle}">${escapeHtml((b as ImageBlock).caption.trim())}</td></tr>`)
      }
    }
    const rows = rowList.join('')
    return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;width:100%;"><tbody>${rows}</tbody></table>`
  }

  const count = layout
  const widthPct = count === 2 ? '50%' : count === 3 ? '33.33%' : '25%'
  const columnIds = block.columnIds ?? []
  const cells = columnIds
    .slice(0, count)
    .map((id) => {
      const b = doc.blocks[id]
      if (!b) return `<td width="${widthPct}" style="width:${widthPct};vertical-align:top;${sectionStyle}"></td>`
      const content = renderContentBlockInner(b as ContentBlock, imageSrcMode)
      const cellStyle = contentBlockTdStyle(b as ContentBlock)
      return `<td width="${widthPct}" style="width:${widthPct};vertical-align:top;${sectionStyle}${cellStyle}">${content}</td>`
    })
    .join('')
  const row = `<tr style="display:flex;">${cells}</tr>`
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;width:100%;table-layout:fixed;"><tbody>${row}</tbody></table>`
}

export function generateEmailHtml(
  doc: EmailDocument,
  options?: { minify?: boolean; imageSrc?: ImageSrcMode }
): string {
  const imageSrcMode = options?.imageSrc ?? 'full'
  const sectionBlocks = doc.rootBlockIds
    .map((id) => doc.blocks[id])
    .filter((b): b is SectionBlock => b != null && b.type === 'section')

  const sectionTables =
    sectionBlocks.length === 0
      ? '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;width:100%;"><tbody><tr style="display:flex;"><td width="100%" style="width:100%;padding:20px;color:#666;">No content yet.</td></tr></tbody></table>'
      : sectionBlocks.map((block) => renderSectionTable(doc, block, imageSrcMode)).join('')

  const full =
    '<!DOCTYPE html>\n' +
    '<html lang="en">\n' +
    '<head>\n' +
    '<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
    '<title>Email</title>\n' +
    '<!--[if mso]>\n<noscript>\n  <xml>\n    <o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings>\n  </xml>\n</noscript>\n<![endif]-->\n' +
    '<style type="text/css">body{width:100%!important;min-width:100%;-webkit-text-size-adjust:100%;}table{border-collapse:collapse;}img{max-width:100%!important;height:auto!important;}</style>\n' +
    '</head>\n' +
    '<body style="margin:0;padding:0;width:100%;max-width:100%;overflow-x:hidden;background-color:#f4f4f4;-webkit-text-size-adjust:100%;">\n' +
    '  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="' +
    String(EMAIL_WIDTH) +
    '" style="width:100%;max-width:' +
    String(EMAIL_WIDTH) +
    'px;margin:0 auto;background-color:#ffffff;border-collapse:collapse;">\n' +
    '    <tbody>\n' +
    '      <tr style="display:flex;"><td width="100%" style="width:100%;padding:0;">' +
    sectionTables +
    '</td></tr>\n' +
    '    </tbody>\n' +
    '  </table>\n' +
    '</body>\n' +
    '</html>'

  if (options?.minify) {
    return full.replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim()
  }
  return full
}
