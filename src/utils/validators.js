export function required(value) {
  return value ? '' : 'This field is required.'
}

export function email(value) {
  if (!value) return 'Email is required.'
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'Enter a valid email address.'
}

export function minLength(value, min) {
  if (!value) return `Minimum ${min} characters required.`
  return value.length >= min ? '' : `Minimum ${min} characters required.`
}
