/**
 * Returns the singular or plural form of a word based on count.
 * Appends 's' by default; pass an explicit plural for irregular forms.
 *
 * @example
 * pluralize(1, 'item')              // 'item'
 * pluralize(3, 'item')              // 'items'
 * pluralize(1, 'child', 'children') // 'child'
 * pluralize(2, 'child', 'children') // 'children'
 */
export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`)
}
