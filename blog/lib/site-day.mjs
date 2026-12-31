// Shared by both static exports, the Pages Function and cover status.
const calendar = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit',
})

export function siteDay(now = new Date()) {
  return calendar.format(now)
}
