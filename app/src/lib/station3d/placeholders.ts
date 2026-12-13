/**
 * Slice 74 — sizes in metres [X width, Y height, Z length along +Z].
 * Pilot rows follow glb-contract.md §3; the others are rough grey boxes (HANDOFF §2), not measurements.
 */
export const PIECE_SIZE: Record<string, readonly [number, number, number]> = {
  'eq-kilmatta': [1, 0.3, 1.5],
  'eq-madrass': [1, 0.1, 2],
  'eq-satsbrada': [0.6, 0.22, 1.2],
  'eq-plint': [1.2, 0.9, 0.6],
  'eq-trampett': [1.2, 0.4, 1.5],
  'eq-landningsmatta': [2, 0.3, 3],
  'eq-tumblingmatta': [1.5, 0.06, 4],
  'eq-airtrack': [1.5, 0.2, 4],
  'eq-mattberg': [1.6, 0.6, 2],
  'eq-flickiskudde': [0.8, 0.3, 1],
  'eq-skumblock': [0.6, 0.4, 0.6],
  'eq-bom': [0.35, 0.3, 3],
  'eq-racke': [1.5, 1.1, 0.6],
  'eq-kon': [0.25, 0.3, 0.25],
  'eq-rockring': [0.5, 0.02, 0.5],
}

export const PLACEHOLDER_COLOR = '#b8b4ad'

export function pieceSize(id: string): readonly [number, number, number] {
  return PIECE_SIZE[id] ?? [0.5, 0.3, 0.5]
}
