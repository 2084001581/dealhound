// Filtering and sorting for the deal list. Pure functions over the deal array:
// given the current controls, return the deals to show, in display order.

import { percentOff, saved, VERDICT_RANK } from './format.js';

export const SORTS = {
  verdict: 'Best verdict first',
  pct: 'Biggest % off',
  saved: 'Biggest $ saved',
  price: 'Lowest price',
  az: 'A–Z',
};

export function applyFilters(deals, state) {
  const q = state.query.trim().toLowerCase();
  const out = deals.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (state.verdict !== 'All' && d.verdict !== state.verdict) return false;
    if (percentOff(d) < state.minPct) return false;
    if (state.maxPrice !== null && d.price > state.maxPrice) return false;
    if (q !== '' && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  return sortDeals(out, state.sort);
}

export function sortDeals(list, sort) {
  const arr = [...list];
  switch (sort) {
    case 'pct':
      return arr.sort((a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a));
    case 'saved':
      return arr.sort((a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a));
    case 'price':
      return arr.sort((a, b) => a.price - b.price || percentOff(b) - percentOff(a));
    case 'az':
      return arr.sort((a, b) => a.title.localeCompare(b.title));
    case 'verdict':
    default:
      return arr.sort(
        (a, b) =>
          VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] ||
          percentOff(b) - percentOff(a),
      );
  }
}

export function defaultState() {
  return {
    query: '',
    category: 'All',
    store: 'All',
    verdict: 'All',
    minPct: 0,
    maxPrice: null,
    sort: 'verdict',
  };
}
