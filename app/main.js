// Routing and wiring for DealHound. The list page keeps its filter state in one
// object; every control re-renders the grid in place, and hash routes open a deal,
// a preset view, or the full list.
//
//   #/                 all deals, filters as left
//   #/new-lows         verdict = new-low
//   #/half-off         50% off or more
//   #/under-50         under $50
//   #/deal/<id>        one deal
//
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { deals, CHECKED_AT } from './deals.js';
import { applyFilters, defaultState } from './filters.js';
import { listPage, detailPage, missingPage, checkedNote, dealCard } from './views.js';
import { checkedAt } from './format.js';

const app = document.getElementById('app');
const state = defaultState();

function renderGrid() {
  const shown = applyFilters(deals, state);
  const grid = document.getElementById('grid');
  const count = document.getElementById('count');
  if (!grid) return;
  grid.innerHTML =
    shown.map(dealCard).join('\n') ||
    '<p class="empty">No deal matches those filters. Try clearing the search or lowering the discount.</p>';
  if (count) {
    count.textContent = `Showing ${shown.length} of ${deals.length} deals · prices checked ${checkedAt(CHECKED_AT)}`;
  }
}

function wireControls() {
  const bind = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(id === 'q' ? 'input' : 'change', fn);
  };
  bind('q', (e) => { state.query = e.target.value; renderGrid(); });
  bind('category', (e) => { state.category = e.target.value; renderGrid(); });
  bind('store', (e) => { state.store = e.target.value; renderGrid(); });
  bind('verdict', (e) => { state.verdict = e.target.value; renderGrid(); });
  bind('minPct', (e) => { state.minPct = Number(e.target.value); renderGrid(); });
  bind('sort', (e) => { state.sort = e.target.value; renderGrid(); });
}

function render() {
  window.__shotReady = false;
  const hash = location.hash;
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | DealHound`;
    app.innerHTML = found ? detailPage(found) : missingPage();
  } else {
    if (hash === '#/new-lows') Object.assign(state, defaultState(), { verdict: 'new-low' });
    else if (hash === '#/half-off') Object.assign(state, defaultState(), { minPct: 50 });
    else if (hash === '#/under-50') Object.assign(state, defaultState(), { maxPrice: 50 });
    document.title = 'DealHound — Real Black Friday deals, checked today';
    const shown = applyFilters(deals, state);
    app.innerHTML = listPage(state, shown);
    wireControls();
    renderGrid();
  }
  const note = document.getElementById('checked-note');
  if (note) note.textContent = checkedNote();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
