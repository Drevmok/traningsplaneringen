/** Slice 63: id of the copy Ny vecka just made, while «Gör Teknik ett steg svårare» is still offered. */
let stepWeekId: string | null = null

export function markNewWeekCopy(id: string): void {
  stepWeekId = id
}

export function clearNewWeekCopy(): void {
  stepWeekId = null
}

export function isNewWeekCopy(id: string): boolean {
  return stepWeekId === id
}
