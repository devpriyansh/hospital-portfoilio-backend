import xss from 'xss'

/**
 * Strips HTML/JS from a string to prevent XSS.
 * Returns empty string for non-string inputs.
 * @param {*} value
 * @returns {string}
 */
export function sanitizeString (value) {
  if (typeof value !== 'string') return ''
  return xss(value.trim())
}

/**
 * Sanitizes all string values in a plain object (1 level deep).
 * @param {Object} obj
 * @returns {Object}
 */
export function sanitizeBody (obj) {
  if (!obj || typeof obj !== 'object') return {}
  const result = {}
  for (const [key, value] of Object.entries(obj)) {
    result[key] = typeof value === 'string' ? sanitizeString(value) : value
  }
  return result
}
