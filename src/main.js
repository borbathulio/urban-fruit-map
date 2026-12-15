import '@borbathulio/design-system/tokens.css';
import '@borbathulio/design-system';
import 'leaflet/dist/leaflet.css';
import './style.css';
import L from 'leaflet';
import { FRUITS, MONTHS, inSeason } from './trees.js';

const $ = (id) => document.getElementById(id);
const thisMonth = new Date().getMonth() + 1;
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const season = (t) => `${MONTHS[t.start - 1]} – ${MONTHS[t.end - 1]}`;

let trees = [];
let pending = null; // lat/lng clicked, waiting for the form

const map = L.map('map').setView([-23.5505, -46.6333], 13);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(map);
const layer = L.layerGroup().addTo(map);

// Fill selects from the shared lists, so the form and server.js never disagree.
const form = $('add-form');
form.fruit.innerHTML = Object.entries(FRUITS).map(([k, f]) => `<option value="${k}">${f.emoji} ${f.name}</option>`).join('');
form.start.innerHTML = form.end.innerHTML = MONTHS.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('');

function render() {
  const onlySeason = $('only-season').checked;
  const visible = trees.filter((t) => !onlySeason || inSeason(t.start, t.end, thisMonth));
  layer.clearLayers();
  $('list').innerHTML = '';
  for (const t of visible) {
    const f = FRUITS[t.fruit];
    const ripe = inSeason(t.start, t.end, thisMonth);
    const badge = ripe ? '<ds-badge variant="success">In season</ds-badge>' : '<ds-badge>Out of season</ds-badge>';
    const icon = L.divIcon({ className: '', html: `<div class="tree-marker ${ripe ? '' : 'off'}">${f.emoji}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] });
    const marker = L.marker([t.lat, t.lng], { icon, title: f.name, alt: f.name })
      .bindPopup(`<strong>${f.emoji} ${f.name}</strong> ${badge}<br>Harvest: ${season(t)}${t.note ? `<br>${esc(t.note)}` : ''}`)
      .addTo(layer);

    const li = document.createElement('li');
    li.innerHTML = `<button type="button"><span class="emoji" aria-hidden="true">${f.emoji}</span>
      <span class="info"><span>${f.name}</span><span class="muted">Harvest: ${season(t)}</span></span>${badge}</button>`;
    li.querySelector('button').onclick = () => { map.setView([t.lat, t.lng], 17); marker.openPopup(); };
    $('list').append(li);
  }
  $('count').textContent = visible.length;
  $('empty').hidden = visible.length > 0;
}

map.on('click', (e) => {
  pending = e.latlng;
  form.reset();
  form.querySelector('ds-text-field').value = ''; // ds-text-field has no formResetCallback
  $('form-error').hidden = true;
  $('add-dialog').open = true;
});

$('cancel').onclick = () => ($('add-dialog').open = false);
$('save').onclick = () => form.requestSubmit();
$('only-season').addEventListener('ds-change', render);

form.onsubmit = async (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const body = { fruit: data.get('fruit'), start: +data.get('start'), end: +data.get('end'), note: form.querySelector('ds-text-field').value, lat: pending.lat, lng: pending.lng };
  $('save').loading = true;
  try {
    const res = await fetch('/api/trees', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error);
    trees.push(json);
    render();
    $('add-dialog').open = false;
  } catch (err) {
    $('form-error').textContent = err.message || 'Could not save. Please try again.';
    $('form-error').hidden = false;
  } finally {
    $('save').loading = false;
  }
};

try {
  trees = await (await fetch('/api/trees')).json();
  if (trees.length) map.fitBounds(trees.map((t) => [t.lat, t.lng]), { padding: [40, 40], maxZoom: 16 });
} catch {
  $('empty').textContent = 'Could not load trees. Is the server running?';
}
render();
