export const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

export function generateSlotsFromBlocks(blocks) {
  if (!blocks || !Array.isArray(blocks)) return []
  const slots = []
  
  for (const block of blocks) {
    if (!block.start || !block.end) continue
    
    // Parse "HH:MM"
    const [startH, startM] = block.start.split(':').map(Number)
    const [endH, endM] = block.end.split(':').map(Number)
    
    let currentMins = startH * 60 + startM
    const endMins = endH * 60 + endM
    
    while (currentMins < endMins) {
      const h = Math.floor(currentMins / 60)
      const m = currentMins % 60
      const ampm = h >= 12 ? 'PM' : 'AM'
      const h12 = h % 12 || 12
      const timeStr = `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`
      slots.push(timeStr)
      currentMins += 30 // 30-minute interval
    }
  }
  return slots
}
