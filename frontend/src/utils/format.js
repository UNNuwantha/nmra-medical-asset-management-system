export const date = value => value ? new Date(value).toLocaleDateString() : '—';
export const money = value => value == null || value === '' ? '—' : new Intl.NumberFormat('en-LK',{style:'currency',currency:'LKR',maximumFractionDigits:0}).format(value);
export const titleCase = value => String(value || '').replaceAll('_',' ').replace(/\b\w/g, c=>c.toUpperCase());
