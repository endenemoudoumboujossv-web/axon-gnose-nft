const $ = (s) => document.querySelector(s);
const state = { items: [], config: null };

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
}
function toast(text) {
  const el = $('#toast'); el.textContent = text; el.classList.add('show');
  clearTimeout(window.__toastTimer); window.__toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}
function waLink(item) {
  const number = state.config && state.config.whatsapp ? state.config.whatsapp : '';
  const msg = 'Bonjour, je souhaite réserver AXON-GNOSE #' + item.id + ' — ' + item.name + '.';
  return number ? 'https://wa.me/' + number + '?text=' + encodeURIComponent(msg) : '#';
}
function renderStatus() {
  const pill = $('#statusPill'); const cfg = state.config || {};
  if (cfg.status === 'live' && cfg.contractAddress) {
    pill.innerHTML = '<i style="background:#27d9c1"></i><span>MINT OUVERT · '+esc(cfg.chain || 'réseau à confirmer')+'</span>';
  } else {
    pill.innerHTML = '<i></i><span>PRÉ-MINT — contrat non déployé</span>';
  }
}
function renderGallery() {
  const gallery = $('#gallery');
  gallery.innerHTML = state.items.map((item) => {
    const media = item.animation ? '<a href="' + esc(item.animation) + '" target="_blank" rel="noopener"><img class="art" src="' + esc(item.image) + '" alt="' + esc(item.name) + ' — œuvre AXON-GNOSE"></a>' : '<img class="art" src="' + esc(item.image) + '" alt="' + esc(item.name) + ' — œuvre AXON-GNOSE">';
    const tags = (item.traits || []).map((t) => '<span class="tag">' + esc(t) + '</span>').join('');
    return '<article class="card">' + media + '<div class="body"><div class="num">PIÈCE ' + esc(item.id) + ' / 03 · ÉDITION 1/1</div><h2>' + esc(item.name) + '</h2><p>' + esc(item.desc) + '</p><div class="meta"><span class="tag">' + esc(item.color) + '</span>' + tags + '</div><div class="actions"><a class="btn primary" href="' + waLink(item) + '" target="_blank" rel="noopener">Réserver</a><a class="btn ghost" href="metadata/' + esc(item.id) + '.json" target="_blank" rel="noopener">Métadonnée</a></div></div></article>';
  }).join('');
}
async function load() {
  try {
    const [cRes, colRes] = await Promise.all([fetch('config.json', { cache: 'no-store' }), fetch('collection.json', { cache: 'no-store' })]);
    state.config = await cRes.json(); const col = await colRes.json(); state.items = col.items || [];
    renderStatus(); renderGallery();
  } catch (err) {
    $('#statusPill').innerHTML = '<i></i><span>Données de collection indisponibles</span>';
    toast('Impossible de charger la collection.');
  }
}
async function connectWallet() {
  if (!window.ethereum) { toast('Aucun portefeuille détecté dans ce navigateur.'); return; }
  try {
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    const addr = accounts && accounts[0] ? accounts[0] : '';
    if (addr) { $('#connectBtn').textContent = addr.slice(0, 6) + '…' + addr.slice(-4); toast('Portefeuille détecté. Aucune transaction envoyée.'); }
  } catch (err) { toast('Connexion au portefeuille annulée.'); }
}
document.addEventListener('DOMContentLoaded', () => { $('#connectBtn').addEventListener('click', connectWallet); load(); });
