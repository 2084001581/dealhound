// Small formatting helpers: money, discounts and times. One job each, no DOM here.

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

// "27 Nov 2026, 4:10 PM UTC" — short enough to read on a card.
export const checkedAt = (iso) =>
  new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  }) + ' UTC';

// Verdict strength, strongest first — used for the default sort.
export const VERDICT_RANK = { 'new-low': 0, strong: 1, routine: 2, inflated: 3 };
