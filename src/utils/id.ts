let counter = 0
export function generateId(prefix = 'block'): string {
  return `${prefix}_${Date.now()}_${++counter}`
}
