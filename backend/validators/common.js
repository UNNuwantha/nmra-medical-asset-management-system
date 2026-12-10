export function cleanText(value, max = 500) {
  if (typeof value !== 'string') return value;
  return value.trim().slice(0, max);
}
export function requireFields(body, fields) {
  const missing = fields.filter((field) => !body[field] || String(body[field]).trim() === '');
  if (missing.length) { const e = new Error(`Required fields: ${missing.join(', ')}`); e.status = 400; throw e; }
}
