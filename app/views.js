// HTML for every page, built from the deal data. Every value is escaped before it
// goes into the page, so a deal's text can never break the markup.

import { deals, VERDICTS, CATEGORIES, STORES, CHECKED_AT } from './deals.js';
import { escape, usd, percentOff, saved, checkedAt } from './format.js';
import { SORTS } from './filters.js';

function verdictBadge(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="verdict verdict-${d.verdict}" title="${escape(v.blurb)}">${escape(v.label)}</span>`;
}

function storeLink(d) {
  return `<a class="store-btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a>`;
}

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top">${verdictBadge(d)}<span class="cat">${escape(d.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="store">${escape(d.store)}</p>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="meta">Checked ${checkedAt(d.checked)} · ${escape(d.source)}</p>
  <p class="card-actions">${storeLink(d)} <a class="details" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

function option(value, current, label) {
  return `<option value="${escape(value)}"${value === current ? ' selected' : ''}>${escape(label)}</option>`;
}

export function controls(state, total) {
  const cats = ['All', ...CATEGORIES].map((c) => option(c, state.category, c === 'All' ? 'All categories' : c)).join('');
  const stores = ['All', ...STORES].map((s) => option(s, state.store, s === 'All' ? 'All stores' : s)).join('');
  const verdicts = ['All', ...Object.keys(VERDICTS)]
    .map((v) => option(v, state.verdict, v === 'All' ? 'Any verdict' : VERDICTS[v].label))
    .join('');
  const sorts = Object.entries(SORTS).map(([k, label]) => option(k, state.sort, label)).join('');
  return `<section class="controls" aria-label="Search and filter">
  <label class="search">Search deals <input id="q" type="search" value="${escape(state.query)}" placeholder="Try “AirPods”, “TV” or “Dyson”…" autocomplete="off"></label>
  <label>Category <select id="category">${cats}</select></label>
  <label>Store <select id="store">${stores}</select></label>
  <label>Verdict <select id="verdict">${verdicts}</select></label>
  <label>Min. discount <select id="minPct">
    ${option('0', String(state.minPct), 'Any discount')}
    ${option('30', String(state.minPct), '30% off or more')}
    ${option('50', String(state.minPct), '50% off or more')}
    ${option('70', String(state.minPct), '70% off or more')}
  </select></label>
  <label>Sort <select id="sort">${sorts}</select></label>
  <p class="count" id="count"></p>
</section>`;
}

export function statsBar() {
  const newLows = deals.filter((d) => d.verdict === 'new-low').length;
  // The biggest saving counts only genuine verdicts: an inflated "was" price
  // would otherwise advertise a saving that was never real.
  const genuine = deals.filter((d) => d.verdict !== 'inflated');
  const biggest = genuine.reduce((a, b) => (saved(b) > saved(a) ? b : a));
  const fiftyPlus = deals.filter((d) => percentOff(d) >= 50).length;
  return `<section class="stats">
  <div><strong>${deals.length}</strong><span>verified deals</span></div>
  <div><strong>${STORES.length}</strong><span>stores</span></div>
  <div><strong>${newLows}</strong><span>new all-time lows</span></div>
  <div><strong>${fiftyPlus}</strong><span>at 50% off or more</span></div>
  <div><strong>${usd(saved(biggest))}</strong><span>biggest genuine saving</span></div>
</section>`;
}

export function listPage(state, shown) {
  const cards = shown.map(dealCard).join('\n');
  return `<h1>Black Friday deals worth your money</h1>
<p class="lede">Every price below was checked at the store or in a deals source that names the store, on <strong>27 Nov 2026</strong>. We flag the padded “was” prices instead of passing them on.</p>
${statsBar()}
${controls(state)}
<div class="grid" id="grid">${cards || '<p class="empty">No deal matches those filters. Try clearing the search or lowering the discount.</p>'}</div>
<section class="legend">
<h2>How to read a verdict</h2>
<ul>${Object.entries(VERDICTS)
    .map(([k, v]) => `<li><span class="verdict verdict-${k}">${escape(v.label)}</span> ${escape(v.blurb)}</li>`)
    .join('')}</ul>
<p class="fine">Prices change fast on Black Friday — the price at checkout is the one that counts. Links go to the store’s own search for the exact product, so you can confirm the price yourself before you buy.</p>
</section>`;
}

export function detailPage(d) {
  const others = deals.filter((x) => x.id !== d.id && x.category === d.category).slice(0, 3);
  const alsoAt = (d.alsoAt ?? [])
    .map(
      (a) =>
        `<tr><td><a href="${escape(a.url)}" target="_blank" rel="noopener">${escape(a.store)}</a></td><td>${usd(a.price)}</td><td>${a.price === d.price ? 'Same price' : a.price < d.price ? `${usd(d.price - a.price)} cheaper` : `${usd(a.price - d.price)} more`}</td></tr>`,
    )
    .join('');
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">${verdictBadge(d)}<span class="cat">${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="store">${escape(d.store)}</p>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save big">You save ${usd(saved(d))} (${percentOff(d)}% off the usual ${usd(d.was)})</p>
  <p>${storeLink(d)}</p>
  <h2>Is it really a deal?</h2>
  <p class="evidence">${escape(d.evidence)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Checked</dt><dd>${checkedAt(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  ${alsoAt ? `<h2>Same product elsewhere</h2><table><thead><tr><th>Store</th><th>Price</th><th>Compared</th></tr></thead><tbody>${alsoAt}</tbody></table>` : ''}
</article>
<section class="more">
<h2>More in ${escape(d.category)}</h2>
<div class="grid">${others.map(dealCard).join('\n')}</div>
</section>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all ${deals.length} deals</a>.</p>`;
}

export function checkedNote() {
  return `All ${deals.length} prices checked ${checkedAt(CHECKED_AT)}. Sources: 9to5Toys, CNN Underscored, TechRadar, Yahoo Shopping, MacRumors and store listings.`;
}
