export const MAX_APARTMENTS = 250;
export const APARTMENT_PREFIX = 'Apt A-';

/**
 * Formats user input like "1", "10", or "001" into "Apt A-001" .. "Apt A-250".
 * Returns empty string if empty or invalid.
 */
export function formatApartmentNumber(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  let num = parseInt(digits, 10);
  if (Number.isNaN(num) || num < 1) return '';
  if (num > MAX_APARTMENTS) num = MAX_APARTMENTS;
  return `${APARTMENT_PREFIX}${String(num).padStart(3, '0')}`;
}

export function isValidApartmentNumber(value) {
  const match = /^Apt A-(\d{3})$/.exec(String(value || '').trim());
  if (!match) return false;
  const num = parseInt(match[1], 10);
  return num >= 1 && num <= MAX_APARTMENTS;
}