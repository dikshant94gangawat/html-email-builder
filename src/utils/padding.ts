import type { Padding } from '../types/schema'

export function paddingToStyle(p?: Partial<Padding>): string {
  if (!p) return ''
  const top = p.top ?? 0
  const right = p.right ?? 0
  const bottom = p.bottom ?? 0
  const left = p.left ?? 0
  return `padding:${top}px ${right}px ${bottom}px ${left}px;`
}
