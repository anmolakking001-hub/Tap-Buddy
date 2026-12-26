import type { Feedback } from './types';

// Quote every cell, and defuse values a spreadsheet would run as a formula.
const cell = (value: string | number | null): string => {
  const text = String(value ?? '');
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
};

export const feedbackCsv = (items: Feedback[]): string =>
  '\uFEFF' + [
    ['Date', 'Rating', 'Message', 'Name', 'Phone'],
    ...items.map((f) => [new Date(f.created_at).toLocaleString('en-IN'), f.rating, f.message, f.customer_name, f.customer_phone]),
  ].map((row) => row.map(cell).join(',')).join('\r\n');
