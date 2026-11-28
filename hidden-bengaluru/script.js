/* script.js — public site. Data comes from store.js (HB). */
const CONFIG = { // edit these
  social: [['Instagram', 'https://www.instagram.com/'], ['X', 'https://x.com/'], ['YouTube', 'https://www.youtube.com/']]
};
const $ = s => document.querySelector(s);
const esc = HB.esc;
let places = [], cats = [], favOnly = false;
const catName = id => cats.find(c => c.id === id)?.name || id;

function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2200); }
const safeImg = u => /^https?:\/\//.test(u || '') ? u : '';
const imgTag = (p, lazy = true) => safeImg(p.image) ? `<img src="${esc(safeImg(p.image))}" alt="${esc(p.name)}" ${lazy ? 'loading="lazy"' : ''} onerror="this.remove()">` : '';

function renderCats() {
  $('#catGrid').innerHTML = cats.map(c => {
    const n = places.filter(p => p.category === c.id).length;
    return `<button class="cat" data-cat="${esc(c.id)}" style="background-image:url('${esc(safeImg(c.image))}')"><span>${esc(c.name)}<small>${n} ${n === 1 ? 'place' : 'places'}</small></span></button>`;
  }).join('');
  $('#fCat').innerHTML = '<option value="">All categories</option>' + cats.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
  const areas = [...new Set(places.map(p => p.area).filter(Boolean))].sort();
  $('#fLoc').innerHTML = '<option value="">All locations</option>' + areas.map(a => `<option>${esc(a)}</option>`).join('');
}

function filtered() {
  const nz = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), q = nz($('#q').value.trim()), c = $('#fCat').value, l = $('#fLoc').value, s = $('#fSort').value, favs = HB.getFavs();
  let r = places.filter(p => (!q || nz([p.name, p.area, p.description, catName(p.category)].join(' ')).includes(q)) && (!c || p.category === c) && (!l || p.area === l) && (!favOnly || favs.includes(p.id)));
  const sorts = { featured: (a, b) => (b.featured - a.featured) || (b.sponsored - a.sponsored), az: (a, b) => a.name.localeCompare(b.name), low: (a, b) => a.budgetMin - b.budgetMin, high: (a, b) => b.budgetMax - a.budgetMax };
  return r.sort(sorts[s]);
}

function renderGrid() {
  const list = filtered(), favs = HB.getFavs();
  $('#empty').hidden = list.length > 0;
  $('#count').textContent = list.length ? `${list.length} ${list.length === 1 ? 'place' : 'places'}` : '';
  $('#grid').innerHTML = list.map(p => `
    <article class="card">
      <div class="ph">${imgTag(p)}
        <div class="tag">${p.demo ? '<b>Demo</b>' : ''}${p.sponsored ? '<b class="gold">Sponsored</b>' : ''}${p.featured ? '<b class="gold">Featured</b>' : ''}</div>
        <button class="heart ${favs.includes(p.id) ? 'on' : ''}" data-fav="${esc(p.id)}" aria-label="Save ${esc(p.name)} to favorites">${favs.includes(p.id) ? '♥' : '♡'}</button>
      </div>
      <div class="body">
        <h3>${esc(p.name)}</h3>
        <div class="meta">${esc(catName(p.category))} · ${esc(p.area)} · ${esc(HB.budgetLabel(p))}</div>
        <p>${esc(p.description)}</p>
        <button class="btn btn-green" data-open="${esc(p.id)}">Explore Details</button>
      </div>
    </article>`).join('');
}

function openDetail(id) {
  const p = places.find(x => x.id === id); if (!p) return;
  const saved = HB.getFavs().includes(id);
  const d = $('#detail');
  d.innerHTML = `<div class="md"><button class="x" aria-label="Close" data-close>×</button>
    <div class="big">${imgTag(p, false)}</div>
    <div class="in"><h2>${esc(p.name)}</h2>
    <p>${p.demo ? '<b>Demo listing:</b> sample content, details not verified. ' : ''}${esc(p.description)}</p>
    <dl><dt>Category</dt><dd>${esc(catName(p.category))}</dd>
    <dt>Area</dt><dd>${esc(p.area)}</dd>
    <dt>Address</dt><dd>${p.address ? esc(p.address) : 'Not verified yet'}</dd>
    <dt>Budget</dt><dd>${esc(HB.budgetLabel(p))}</dd>
    <dt>Opening hours</dt><dd>${p.hours ? esc(p.hours) : 'Not verified. Check before you go.'}</dd></dl>
    <div class="acts"><a class="btn btn-green" target="_blank" rel="noopener" href="${HB.mapsLink(p)}">Get directions</a>
    <button class="btn btn-gold" id="dFav" data-fav="${esc(id)}">${saved ? '♥ Saved' : '♡ Save to favorites'}</button></div></div></div>`;
  d.showModal();
}

function toggleFav(id) {
  const on = HB.toggleFav(id);
  toast(on ? 'Saved to favorites' : 'Removed from favorites');
  const b = $('#dFav'); if (b && b.dataset.fav === id) b.textContent = on ? '♥ Saved' : '♡ Save to favorites';
  renderGrid();
}

const DOCS = {
  privacy: ['Privacy Policy', HB.usingSupabase ? 'When you subscribe or send a message, your email (and name and message) are stored in our database so we can reply. Saved places stay in your own browser. We do not sell your data. Replace this text with a full policy before launch.' : 'This prototype stores your saved places, newsletter email and messages in your own browser (localStorage). Nothing is sent to a server yet. Before launch, replace this text with a policy that matches how you actually collect and use data.'],
  terms: ['Terms', 'Hidden Bengaluru is a discovery guide. Listings marked Demo are sample content. Always confirm addresses, hours and prices with the business before visiting. Replace this text with your own terms before launch.']
};

function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

document.addEventListener('click', e => {
  const t = e.target.closest('[data-cat],[data-fav],[data-open],[data-close],[data-doc]');
  if (t?.dataset.cat) { $('#fCat').value = t.dataset.cat; renderGrid(); $('#explore').scrollIntoView(); }
  else if (t?.dataset.fav) toggleFav(t.dataset.fav);
  else if (t?.dataset.open) openDetail(t.dataset.open);
  else if (t?.hasAttribute('data-close')) t.closest('dialog').close();
  else if (t?.dataset.doc) { const [h, b] = DOCS[t.dataset.doc]; $('#doc').innerHTML = `<div class="md"><button class="x" aria-label="Close" data-close>×</button><h2 style="padding:36px 36px 0;font-family:var(--serif);color:var(--green)">${h}</h2><p style="padding:12px 36px 36px">${b}</p></div>`; $('#doc').showModal(); }
  if (e.target.tagName === 'DIALOG') e.target.close(); // click on backdrop
  if (e.target.closest('#links a')) closeMenu();
});

function closeMenu() { $('#links').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false'); }
$('#burger').onclick = () => { const o = $('#links').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o); };
addEventListener('scroll', () => $('#nav').classList.toggle('solid', scrollY > 60), { passive: true });
['#q', '#fCat', '#fLoc', '#fSort'].forEach(s => $(s).addEventListener('input', renderGrid));
$('#favOnly').onclick = e => { favOnly = !favOnly; e.currentTarget.setAttribute('aria-pressed', favOnly); renderGrid(); };
$('#clear').onclick = () => { $('#q').value = $('#fCat').value = $('#fLoc').value = ''; favOnly = false; $('#favOnly').setAttribute('aria-pressed', false); renderGrid(); };

$('#newsForm').addEventListener('submit', async e => {
  e.preventDefault();
  const v = $('#newsEmail').value.trim(), m = $('#newsMsg');
  if (!validEmail(v)) { m.className = 'msg err'; m.textContent = 'Enter a valid email address, like name@example.com.'; return; }
  const added = await HB.addSubscriber(v);
  m.className = 'msg ok'; m.textContent = added ? 'You are subscribed. Thank you!' : 'That email is already subscribed.';
  if (added) e.target.reset();
});

$('#contactForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = { name: $('#cName'), email: $('#cEmail'), message: $('#cMsg') }, s = $('#cStatus');
  let ok = true;
  Object.values(f).forEach(i => { const bad = !i.value.trim() || (i.type === 'email' && !validEmail(i.value.trim())); i.classList.toggle('bad', bad); if (bad) ok = false; });
  if (!ok) { s.className = 'msg err'; s.textContent = 'Please fill in every field with a valid email.'; return; }
  await HB.addMessage({ name: f.name.value.trim(), email: f.email.value.trim(), message: f.message.value.trim() });
  s.className = 'msg ok'; s.textContent = 'Message saved. We will reply soon.'; e.target.reset();
});

(async function init() {
  $('#yr').textContent = new Date().getFullYear();
  $('#social').innerHTML = CONFIG.social.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('');
  $('#grid').innerHTML = '<div class="skel"></div>'.repeat(3);
  try { [cats, places] = await Promise.all([HB.listCategories(), HB.listPlaces()]); }
  catch (err) { console.error(err); $('#grid').innerHTML = '<p class="notice">Could not load places. Check your connection and refresh.</p>'; return; }
  renderCats(); renderGrid();
})();
