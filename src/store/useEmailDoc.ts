import { useState, useCallback } from 'react'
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
  BlockType,
} from '../types/schema'
import { generateId } from '../utils/id'

/** Data URI placeholder so image always loads without external request (via.placeholder.com can fail). */
const DEFAULT_IMAGE_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='200'%3E%3Crect fill='%23e2e8f0' width='600' height='200'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%2394a3b8' font-size='14' font-family='sans-serif'%3EImage%3C/text%3E%3C/svg%3E"

const createInitialDoc = (): EmailDocument => {
  const sectionId = generateId('section')
  const textId = generateId('text')
  const section: SectionBlock = {
    id: sectionId,
    type: 'section',
    padding: { top: 24, right: 24, bottom: 24, left: 24 },
    backgroundColor: '#ffffff',
    children: [textId],
  }
    const text: TextBlock = {
    id: textId,
    type: 'text',
    content: 'Welcome! Drag new sections and text blocks from the left. Edit in the panel on the right.',
    padding: { top: 16, right: 24, bottom: 16, left: 24 },
    textColor: '#333333',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'left',
    fontWeight: 'normal',
    textDecoration: 'none',
  }
  return {
    rootBlockIds: [sectionId],
    blocks: {
      [sectionId]: section,
      [textId]: text,
    },
  }
}

export function useEmailDoc() {
  const [doc, setDoc] = useState<EmailDocument>(createInitialDoc)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const updateBlock = useCallback((id: string, updates: Partial<Block>) => {
    setDoc((d) => {
      const current = d.blocks[id]
      if (!current) return d
      const u = updates as Record<string, unknown>
      const cur = current as unknown as Record<string, unknown>
      const mergedPadding =
        u.padding && typeof u.padding === 'object' && !Array.isArray(u.padding)
          ? { ...(cur.padding as object || {}), ...u.padding }
          : undefined
      const mergedBorder =
        u.border && typeof u.border === 'object' && !Array.isArray(u.border)
          ? { ...(cur.border as object || {}), ...u.border }
          : undefined

      let next: Block

      if (current.type === 'text') {
        const tCur = current as TextBlock
        const tUp = updates as Partial<TextBlock>
        const textAlignVal = u.textAlign ?? tUp.textAlign ?? tCur.textAlign
        const textAlign: 'left' | 'center' | 'right' =
          textAlignVal === 'center' || textAlignVal === 'right' ? textAlignVal : 'left'
        next = {
          id: tCur.id,
          type: 'text',
          content: tUp.content !== undefined ? tUp.content : tCur.content,
          padding: mergedPadding ?? tCur.padding,
          backgroundColor: tUp.backgroundColor !== undefined ? tUp.backgroundColor : tCur.backgroundColor,
          textColor: tUp.textColor !== undefined ? tUp.textColor : tCur.textColor,
          fontSize: tUp.fontSize !== undefined ? tUp.fontSize : tCur.fontSize,
          lineHeight: tUp.lineHeight !== undefined ? tUp.lineHeight : tCur.lineHeight,
          textAlign,
          fontFamily: tUp.fontFamily !== undefined ? tUp.fontFamily : tCur.fontFamily,
          fontWeight: tUp.fontWeight !== undefined ? tUp.fontWeight : tCur.fontWeight,
          letterSpacing: tUp.letterSpacing !== undefined ? tUp.letterSpacing : tCur.letterSpacing,
          textDecoration: tUp.textDecoration !== undefined ? tUp.textDecoration : tCur.textDecoration,
          border: mergedBorder ?? tCur.border,
        }
      } else if (current.type === 'image') {
        const iCur = current as ImageBlock
        const iUp = updates as Partial<ImageBlock>
        const mergedImageBorder =
          iUp.border && typeof iUp.border === 'object'
            ? { ...(iCur.border || {}), ...iUp.border }
            : iCur.border
        next = {
          ...current,
          ...updates,
          padding: mergedPadding ?? iCur.padding,
          align: iUp.align !== undefined ? iUp.align : (iCur.align ?? 'left'),
          border: mergedImageBorder,
          borderRadius: iUp.borderRadius !== undefined ? iUp.borderRadius : iCur.borderRadius,
          caption: iUp.caption !== undefined ? iUp.caption : iCur.caption,
          objectFit: iUp.objectFit !== undefined ? iUp.objectFit : iCur.objectFit,
          overlayText: iUp.overlayText !== undefined ? iUp.overlayText : iCur.overlayText,
          overlayPosition: iUp.overlayPosition !== undefined ? iUp.overlayPosition : (iCur.overlayPosition ?? 'bottom'),
          overlayTextColor: iUp.overlayTextColor !== undefined ? iUp.overlayTextColor : (iCur.overlayTextColor ?? '#ffffff'),
          overlayX: iUp.overlayX !== undefined ? iUp.overlayX : iCur.overlayX,
          overlayY: iUp.overlayY !== undefined ? iUp.overlayY : iCur.overlayY,
          overlayFontSize: iUp.overlayFontSize !== undefined ? iUp.overlayFontSize : (iCur.overlayFontSize ?? 12),
          overlayFontFamily: iUp.overlayFontFamily !== undefined ? iUp.overlayFontFamily : iCur.overlayFontFamily,
          overlayFontWeight: iUp.overlayFontWeight !== undefined ? iUp.overlayFontWeight : (iCur.overlayFontWeight ?? 'normal'),
          overlayTextAlign: iUp.overlayTextAlign !== undefined ? iUp.overlayTextAlign : (iCur.overlayTextAlign ?? 'center'),
          overlayLetterSpacing: iUp.overlayLetterSpacing !== undefined ? iUp.overlayLetterSpacing : iCur.overlayLetterSpacing,
          overlayTextDecoration: iUp.overlayTextDecoration !== undefined ? iUp.overlayTextDecoration : (iCur.overlayTextDecoration ?? 'none'),
        } as ImageBlock
      } else if (current.type === 'button') {
        const bCur = current as ButtonBlock
        const bUp = updates as Partial<ButtonBlock>
        next = {
          ...current,
          ...updates,
          padding: mergedPadding ?? bCur.padding,
          align: bUp.align !== undefined ? bUp.align : (bCur.align ?? 'center'),
        } as ButtonBlock
      } else {
        next = {
          ...current,
          ...updates,
          ...(mergedPadding !== undefined ? { padding: mergedPadding } : {}),
          ...(mergedBorder !== undefined ? { border: mergedBorder } : {}),
        } as Block
      }

      return {
        ...d,
        blocks: { ...d.blocks, [id]: next },
      }
    })
  }, [])

  const addSectionAt = useCallback((index: number, layout: 1 | 2 | 3 | 4 = 1) => {
    const sectionId = generateId('section')
    const textBlocks: TextBlock[] = []
    const ids: string[] = []
    const colCount = layout === 1 ? 1 : layout

    for (let i = 0; i < colCount; i++) {
      const textId = generateId('text')
      ids.push(textId)
      textBlocks.push({
        id: textId,
        type: 'text',
        content: layout === 1 ? 'New section. Edit this text.' : `Column ${i + 1}. Edit this text.`,
        padding: { top: 16, right: 24, bottom: 16, left: 24 },
        textColor: '#333333',
        fontSize: 16,
        lineHeight: 24,
        textAlign: 'left',
        fontWeight: 'normal',
        textDecoration: 'none',
      })
    }

    const section: SectionBlock =
      layout === 1
        ? {
            id: sectionId,
            type: 'section',
            layout: 1,
            padding: { top: 24, right: 24, bottom: 24, left: 24 },
            backgroundColor: '#ffffff',
            children: ids,
          }
        : {
            id: sectionId,
            type: 'section',
            layout,
            padding: { top: 24, right: 24, bottom: 24, left: 24 },
            backgroundColor: '#ffffff',
            children: [],
            columnIds: ids,
          }

    const newBlocks: Record<string, Block> = { [sectionId]: section }
    textBlocks.forEach((t) => {
      newBlocks[t.id] = t
    })
    setDoc((d) => ({
      rootBlockIds: [...d.rootBlockIds.slice(0, index), sectionId, ...d.rootBlockIds.slice(index)],
      blocks: { ...d.blocks, ...newBlocks },
    }))
    setSelectedId(sectionId)
    return sectionId
  }, [])

  const createContentBlock = useCallback((type: BlockType): Block => {
    const id = generateId(type)
    switch (type) {
      case 'text': {
        const t: TextBlock = {
          id,
          type: 'text',
          content: 'New text block.',
          padding: { top: 16, right: 24, bottom: 16, left: 24 },
          textColor: '#333333',
          fontSize: 16,
          lineHeight: 24,
          textAlign: 'left',
          fontWeight: 'normal',
          textDecoration: 'none',
        }
        return t
      }
      case 'image': {
        const i: ImageBlock = {
          id,
          type: 'image',
          src: DEFAULT_IMAGE_PLACEHOLDER,
          alt: 'Image',
          width: 600,
          height: 200,
          padding: { top: 16, right: 24, bottom: 16, left: 24 },
          objectFit: 'cover',
        }
        return i
      }
      case 'button': {
        const b: ButtonBlock = {
          id,
          type: 'button',
          label: 'Click here',
          href: '#',
          padding: { top: 16, right: 24, bottom: 16, left: 24 },
          backgroundColor: '#2563eb',
          textColor: '#ffffff',
          fontSize: 16,
          align: 'center',
        }
        return b
      }
      case 'divider': {
        const d: DividerBlock = {
          id,
          type: 'divider',
          padding: { top: 16, right: 24, bottom: 16, left: 24 },
          border: { width: 1, style: 'solid', color: '#e0e0e0' },
        }
        return d
      }
      case 'spacer': {
        const s: SpacerBlock = { id, type: 'spacer', height: 24 }
        return s
      }
      default:
        return createContentBlock('text')
    }
  }, [])

  const addTextToSection = useCallback((sectionId: string, atIndex: number) => {
    const block = doc.blocks[sectionId] as SectionBlock | undefined
    if (block?.type !== 'section' || (block.layout ?? 1) !== 1) return
    const newBlock = createContentBlock('text')
    const newChildren = [...block.children]
    newChildren.splice(atIndex, 0, newBlock.id)
    setDoc((d) => ({
      ...d,
      blocks: {
        ...d.blocks,
        [sectionId]: { ...block, children: newChildren },
        [newBlock.id]: newBlock,
      },
    }))
    setSelectedId(newBlock.id)
    return newBlock.id
  }, [doc.blocks, createContentBlock])

  const addBlockToSection = useCallback((sectionId: string, type: BlockType, atIndex: number) => {
    if (type === 'section') return
    const block = doc.blocks[sectionId] as SectionBlock | undefined
    if (block?.type !== 'section') return
    if ((block.layout ?? 1) !== 1) return
    const newBlock = createContentBlock(type)
    const newChildren = [...block.children]
    newChildren.splice(atIndex, 0, newBlock.id)
    setDoc((d) => ({
      ...d,
      blocks: {
        ...d.blocks,
        [sectionId]: { ...block, children: newChildren },
        [newBlock.id]: newBlock,
      },
    }))
    setSelectedId(newBlock.id)
    return newBlock.id
  }, [doc.blocks, createContentBlock])

  const addBlockToColumn = useCallback(
    (sectionId: string, columnIndex: number, type: BlockType) => {
      if (type === 'section') return
      const newBlock = createContentBlock(type)
      setDoc((d) => {
        const block = d.blocks[sectionId] as SectionBlock | undefined
        if (block?.type !== 'section' || !block.columnIds) return d
        const layout = block.layout ?? 2
        if (columnIndex < 0 || columnIndex >= layout) return d
        const columnIds = [...block.columnIds]
        const oldId = columnIds[columnIndex]
        columnIds[columnIndex] = newBlock.id
        const next = { ...d.blocks, [sectionId]: { ...block, columnIds }, [newBlock.id]: newBlock }
        if (oldId) delete next[oldId]
        return { ...d, blocks: next }
      })
      setSelectedId(newBlock.id)
      return newBlock.id
    },
    [createContentBlock]
  )

  const addColumnsBlockToSection = useCallback(
    (sectionId: string, atIndex: number, columnCount: 2 | 3 | 4) => {
      const block = doc.blocks[sectionId] as SectionBlock | undefined
      if (block?.type !== 'section' || (block.layout ?? 1) !== 1) return null
      const columnsId = generateId('columns')
      const textBlocks: TextBlock[] = []
      const columnIds: string[] = []
      for (let i = 0; i < columnCount; i++) {
        const textId = generateId('text')
        columnIds.push(textId)
        textBlocks.push({
          id: textId,
          type: 'text',
          content: `Column ${i + 1}. Edit this text.`,
          padding: { top: 16, right: 24, bottom: 16, left: 24 },
          textColor: '#333333',
          fontSize: 16,
          lineHeight: 24,
          textAlign: 'left',
          fontWeight: 'normal',
          textDecoration: 'none',
        })
      }
      const columnsBlock: ColumnsBlock = {
        id: columnsId,
        type: 'columns',
        columnCount,
        columnIds,
        padding: { top: 16, right: 24, bottom: 16, left: 24 },
      }
      const newChildren = [...block.children]
      newChildren.splice(atIndex, 0, columnsId)
      const newBlocks: Record<string, Block> = {
        [sectionId]: { ...block, children: newChildren },
        [columnsId]: columnsBlock,
      }
      textBlocks.forEach((t) => {
        newBlocks[t.id] = t
      })
      setDoc((d) => ({
        ...d,
        blocks: { ...d.blocks, ...newBlocks },
      }))
      setSelectedId(columnsId)
      return columnsId
    },
    [doc.blocks]
  )

  const addBlockToColumnsBlock = useCallback(
    (columnsBlockId: string, columnIndex: number, type: BlockType) => {
      if (type === 'section') return
      const newBlock = createContentBlock(type)
      setDoc((d) => {
        const block = d.blocks[columnsBlockId] as ColumnsBlock | undefined
        if (block?.type !== 'columns') return d
        if (columnIndex < 0 || columnIndex >= block.columnCount) return d
        const columnIds = [...block.columnIds]
        const oldId = columnIds[columnIndex]
        columnIds[columnIndex] = newBlock.id
        const next = { ...d.blocks, [columnsBlockId]: { ...block, columnIds }, [newBlock.id]: newBlock }
        if (oldId) delete next[oldId]
        return { ...d, blocks: next }
      })
      setSelectedId(newBlock.id)
      return newBlock.id
    },
    [createContentBlock]
  )

  const deleteBlock = useCallback((id: string) => {
    setDoc((d) => {
      const block = d.blocks[id]
      if (!block) return d
      if (block.type === 'section') {
        const next = { ...d.blocks }
        delete next[id]
        const sec = block as SectionBlock
        sec.children.forEach((cid) => delete next[cid])
        ;(sec.columnIds ?? []).forEach((cid) => delete next[cid])
        return {
          rootBlockIds: d.rootBlockIds.filter((b) => b !== id),
          blocks: next,
        }
      }
      if (block.type === 'columns') {
        const next = { ...d.blocks }
        ;(block as ColumnsBlock).columnIds.forEach((cid) => delete next[cid])
        delete next[id]
        const parent = Object.values(d.blocks).find((b) => {
          if (b.type !== 'section') return false
          return (b as SectionBlock).children.includes(id)
        }) as SectionBlock | undefined
        if (parent) {
          next[parent.id] = {
            ...parent,
            children: parent.children.filter((c) => c !== id),
          } as SectionBlock
        }
        return { ...d, blocks: next }
      }
      const parent = Object.values(d.blocks).find((b) => {
        if (b.type !== 'section') return false
        const s = b as SectionBlock
        return s.children.includes(id) || (s.columnIds ?? []).includes(id)
      }) as SectionBlock | undefined
      if (!parent) return d
      const next = { ...d.blocks }
      delete next[id]
      if (parent.children.includes(id)) {
        next[parent.id] = {
          ...parent,
          children: parent.children.filter((c) => c !== id),
        } as SectionBlock
      } else {
        next[parent.id] = {
          ...parent,
          columnIds: (parent.columnIds ?? []).filter((c) => c !== id),
        } as SectionBlock
      }
      return { ...d, blocks: next }
    })
    if (selectedId === id) setSelectedId(null)
  }, [selectedId])

  const selectedBlock = selectedId ? doc.blocks[selectedId] : null

  return {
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
  }
}
