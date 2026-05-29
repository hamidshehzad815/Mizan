/** Dispatched when point_events change so UI can refetch totals. */
export const POINTS_UPDATED_EVENT = 'mizan:points-updated'

export function notifyPointsUpdated() {
  window.dispatchEvent(new CustomEvent(POINTS_UPDATED_EVENT))
}
