export const LISTING_STATUSES = [
  { value: 'For Sale',       label: 'For Sale',       color: '#2e7d32' },
  { value: 'Coming Soon',    label: 'Coming Soon',    color: '#1565c0' },
  { value: 'Under Contract', label: 'Under Contract', color: '#e65100' },
  { value: 'Pending',        label: 'Pending',        color: '#f57f17' },
  { value: 'Sold',           label: 'Sold',           color: '#616161' },
  { value: 'Off Market',     label: 'Off Market',     color: '#b71c1c' },
]

export const ACTIVE_STATUSES = ['For Sale', 'Coming Soon', 'Under Contract', 'Pending']

export function getStatusColor(status) {
  return LISTING_STATUSES.find(s => s.value === status)?.color ?? '#1a3a5c'
}
