/* ═══ LANGUE ═══ */
const savedLang = localStorage.getItem('ola-lang');
let lang = savedLang === 'en' ? 'en' : 'fr';

function setLang(l) {
  lang = l;
  localStorage.setItem('ola-lang', l);
  const btnFR = document.getElementById('btnFR');
  const btnEN = document.getElementById('btnEN');
  if (btnFR) btnFR.classList.toggle('on', l === 'fr');
  if (btnEN) btnEN.classList.toggle('on', l === 'en');
  document.querySelectorAll('[data-' + l + ']').forEach(el => {
    const value = el.getAttribute('data-' + l);
    // Autoriser uniquement les retours à la ligne <br> dans les textes de traduction.
    // Les autres caractères restent du texte : aucune interprétation HTML arbitraire.
    const parts = value.split(/<br\s*\/?\s*>/gi);
    el.replaceChildren();
    parts.forEach((part, index) => {
      if (index) el.appendChild(document.createElement('br'));
      el.appendChild(document.createTextNode(part));
    });
  });
  document.querySelectorAll('[data-placeholder-' + l + ']').forEach(el => {
    el.placeholder = el.getAttribute('data-placeholder-' + l);
  });
  updateCartUI();
  if (typeof updateStatus === 'function') updateStatus();
  if (typeof updateCountdown === 'function') updateCountdown();
  if (typeof updateOlaBotLang === 'function') updateOlaBotLang();
}

// Appliquer la langue sauvegardée au chargement
document.addEventListener('DOMContentLoaded', () => {
  setLang(lang);
  updateCartUI();
});

/* ═══ AVIS CLIENTS — FORMULAIRE ET AFFICHAGE ═══ */
let selectedReviewRating = 0;

function escapeReviewHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[char]));
}

function setReviewRating(value) {
  selectedReviewRating = Number(value);
  const hidden = document.getElementById('reviewRating');
  if (hidden) hidden.value = String(selectedReviewRating);
  document.querySelectorAll('.review-star').forEach(button => {
    const active = Number(button.dataset.rating) <= selectedReviewRating;
    button.classList.toggle('is-selected', active);
    button.textContent = active ? '★' : '☆';
    button.setAttribute('aria-pressed', Number(button.dataset.rating) === selectedReviewRating ? 'true' : 'false');
  });
}

function showReviewStatus(message, isError = false) {
  const status = document.getElementById('reviewFormStatus');
  if (!status) return;
  status.textContent = message;
  status.classList.toggle('is-error', isError);
}

function renderPublicReviews(reviews, summary) {
  const list = document.getElementById('reviewsList');
  if (!list) return;
  const isEn = lang === 'en';
  const average = Number(summary?.average || 0);
  const count = Number(summary?.count || 0);
  const averageEl = document.getElementById('reviewsAverage');
  const starsEl = document.getElementById('reviewsAverageStars');
  const countEl = document.getElementById('reviewsCount');
  if (averageEl) averageEl.textContent = count ? average.toFixed(1) + ' / 5' : '—';
  if (starsEl) {
    const rounded = Math.round(average);
    starsEl.textContent = '★'.repeat(count ? rounded : 0) + '☆'.repeat(5 - (count ? rounded : 0));
  }
  if (countEl) countEl.textContent = count
    ? (isEn ? count + (count > 1 ? ' published reviews' : ' published review') : count + (count > 1 ? ' avis publiés' : ' avis publié'))
    : (isEn ? 'No reviews published yet' : 'Aucun avis publié pour le moment');

  if (!Array.isArray(reviews) || !reviews.length) {
    list.innerHTML = '<p class="reviews-empty">' + (isEn
      ? 'Be the first to share your experience with OlaPrestige.'
      : 'Soyez le premier à partager votre expérience avec OlaPrestige.') + '</p>';
    return;
  }
  list.innerHTML = reviews.map(review => {
    const rating = Math.max(0, Math.min(5, Number(review.rating) || 0));
    const name = escapeReviewHtml(review.customer_name || (isEn ? 'Customer' : 'Client'));
    const product = escapeReviewHtml(review.product || '');
    const comment = escapeReviewHtml(review.comment || '');
    const date = new Date(review.created_at);
    const dateText = Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(isEn ? 'en-US' : 'fr-FR', {day:'numeric',month:'short',year:'numeric'}).format(date);
    const stars = '★'.repeat(rating) + '☆'.repeat(5-rating);
    return '<article class="avis-card vis">' +
      '<div class="avis-stars" aria-label="' + rating + ' / 5">' + stars + '</div>' +
      '<span class="review-product-tag">' + product + '</span>' +
      '<p class="avis-txt">' + comment + '</p>' +
      '<div class="avis-auth"><div class="avis-av">' + escapeReviewHtml(name.trim().charAt(0).toUpperCase()) + '</div>' +
      '<div><strong>' + name + '</strong><small>' + (isEn ? 'Moderated by OlaPrestige' : 'Avis modéré par OlaPrestige') + (dateText ? ' · ' + escapeReviewHtml(dateText) : '') + '</small></div></div>' +
      '</article>';
  }).join('');
}

async function loadPublicReviews() {
  const list = document.getElementById('reviewsList');
  if (!list) return;
  try {
    const response = await fetch('/api/reviews', {headers:{'Accept':'application/json'}});
    if (!response.ok) throw new Error('reviews_unavailable');
    const data = await response.json();
    renderPublicReviews(data.reviews || [], data.summary || {});
  } catch (error) {
    list.innerHTML = '<p class="reviews-empty">' + (lang === 'en'
      ? 'Reviews are temporarily unavailable. Please try again later.'
      : 'Les avis sont momentanément indisponibles. Réessayez plus tard.') + '</p>';
  }
}

function initCustomerReviews() {
  const form = document.getElementById('reviewForm');
  if (!form) return;
  document.querySelectorAll('.review-star').forEach(button => {
    button.addEventListener('click', () => setReviewRating(button.dataset.rating));
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const isEn = lang === 'en';
    if (!selectedReviewRating) {
      showReviewStatus(isEn ? 'Please select a star rating.' : 'Veuillez sélectionner une note en étoiles.', true);
      return;
    }
    const submit = document.getElementById('reviewSubmit');
    const payload = {
      name:document.getElementById('reviewName').value.trim(),
      product:document.getElementById('reviewProduct').value.trim(),
      rating:selectedReviewRating,
      comment:document.getElementById('reviewComment').value.trim(),
      orderReference:document.getElementById('reviewOrder').value.trim(),
      website:document.getElementById('reviewWebsite').value.trim()
    };
    if (submit) submit.disabled = true;
    showReviewStatus(isEn ? 'Sending your review…' : 'Envoi de votre avis…');
    try {
      const response = await fetch('/api/reviews', {
        method:'POST',
        headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify(payload)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'submit_failed');
      form.reset();
      setReviewRating(0);
      showReviewStatus(isEn
        ? 'Thank you. Your review has been received and will appear after our team checks it.'
        : 'Merci. Votre avis a bien été reçu et sera publié après vérification par notre équipe.');
    } catch (error) {
      const message = error.message === 'rate_limited'
        ? (isEn ? 'You have already submitted a review recently. Please try again later.' : 'Vous avez déjà envoyé un avis récemment. Réessayez plus tard.')
        : (isEn ? 'Your review could not be sent. Please try again.' : 'Votre avis n’a pas pu être envoyé. Veuillez réessayer.');
      showReviewStatus(message, true);
    } finally {
      if (submit) submit.disabled = false;
    }
  });
  loadPublicReviews();
}

document.addEventListener('DOMContentLoaded', initCustomerReviews);

/* ═══ STATUS ═══ */
function getStoreHoursState() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Porto-Novo',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(new Date());
  const day = parts.find(part => part.type === 'weekday')?.value || '';
  const hour = Number(parts.find(part => part.type === 'hour')?.value || 0);
  const minute = Number(parts.find(part => part.type === 'minute')?.value || 0);
  const minuteOfDay = hour * 60 + minute;
  const openingHour = day === 'Monday' ? 9 : 20;
  const openingMinute = openingHour * 60;
  const closingMinute = 23 * 60;
  const open = minuteOfDay >= openingMinute && minuteOfDay <= closingMinute;
  return { open, openingHour, day };
}

function isStoreOpen() {
  return getStoreHoursState().open;
}

function guardStoreOpen() {
  if (isStoreOpen()) return true;
  const fr = lang !== 'en';
  toast(fr
    ? '⏰ Les commandes sont actuellement fermées. Consultez nos horaires d’ouverture.'
    : '⏰ Orders are currently closed. Please check our opening hours.');
  return false;
}

function updateStatus() {
  const p = document.getElementById('statusPill');
  if (!p) return;
  const open = isStoreOpen();
  const isEn = lang === 'en';
  p.textContent = open
    ? (isEn ? '● Open' : '● Ouvert')
    : (isEn ? '● Closed' : '● Fermé');
  p.className = 'status-pill ' + (open ? 's-open' : 's-closed');
}
updateStatus();
setInterval(updateStatus, 60000);

/* ═══ PANIER (persistant via localStorage) ═══ */
let cart = [];
try {
  cart = JSON.parse(localStorage.getItem('ola-cart') || '[]');
  // Sécurité : nettoyer toute donnée corrompue (prix non numériques, quantités invalides)
  cart = cart.filter(i => i && typeof i.id === 'string' && Number.isSafeInteger(i.price) && i.price > 0 && Number.isSafeInteger(i.qty) && i.qty > 0);
} catch (e) {
  cart = [];
}

// Fonction centralisée de calcul du sous-total — utilisée PARTOUT pour garantir la cohérence
function cartSubtotal() {
  return cart.reduce((s, i) => {
    const price = Number(i.price) || 0;
    const qty   = Number(i.qty) || 0;
    return s + (price * qty);
  }, 0);
}
const DELIVERY_FEE = 1000;

function saveCart() {
  localStorage.setItem('ola-cart', JSON.stringify(cart));
}

function addToCart(btn) {
  const card = btn.closest('.p-card');
  if (!card) return;
  const price = parseInt(card.dataset.price);
  if (!price) return;
  const id = card.dataset.id;
  const nameFr = card.getAttribute('data-name-fr');
  const nameEn = card.getAttribute('data-name-en') || nameFr;
  const img = card.dataset.img;
  const ex = cart.find(i => i.id === id);
  if (ex) ex.qty++;
  else cart.push({ id, nameFr, nameEn, price, img, qty:1 });
  saveCart();
  updateCartUI();
  playAddSound();
  const name = lang === 'en' ? nameEn : nameFr;
  showCartAdded(name);
}


/* ═══ AJOUT AU PANIER — BOISSONS AVEC TARIFS AU CHOIX ═══ */
function addDrinkToCart(btn) {
  const card = btn.closest('.drink-card');
  const select = card ? card.querySelector('.drink-price-select') : null;
  if (!card || !select) return;
  const option = select.options[select.selectedIndex];
  const price = Number(option.value);
  if (!Number.isFinite(price) || price <= 0) return;
  const variantFr = option.getAttribute('data-fr') || option.textContent.trim();
  const variantEn = option.getAttribute('data-en') || variantFr;
  const baseFr = card.getAttribute('data-name-fr');
  const baseEn = card.getAttribute('data-name-en') || baseFr;
  const nameFr = baseFr + ' — ' + variantFr;
  const nameEn = baseEn + ' — ' + variantEn;
  const id = card.dataset.id + '-' + price;
  const existing = cart.find(item => item.id === id);
  if (existing) existing.qty++;
  else cart.push({ id, nameFr, nameEn, price, img: card.dataset.img || 'logo.png', qty: 1 });
  saveCart();
  updateCartUI();
  playAddSound();
  showCartAdded(lang === 'en' ? nameEn : nameFr);
}

/* ═══ AJOUT PANIER — POISSON BRAISÉ AVEC ACCOMPAGNEMENT ═══ */
function addFishToCart(btn) {
  const card = btn.closest('.p-card');
  if (!card) return;
  const price = parseInt(card.dataset.price);
  if (!price) return;

  const sideSelect = card.querySelector('.fish-select');
  const sideValue = sideSelect ? sideSelect.value : '';
  const sideOption = sideSelect ? sideSelect.options[sideSelect.selectedIndex] : null;
  const sideFr = sideOption ? (sideOption.getAttribute('data-fr') || sideValue) : sideValue;
  const sideEn = sideOption ? (sideOption.getAttribute('data-en') || sideValue) : sideValue;

  // L'id inclut l'accompagnement pour que chaque variante soit une ligne distincte au panier
  const baseId = card.dataset.id;
  const sideKeys = {
    'Akassa': 'akassa',
    'Couscous': 'couscous',
    'Riz': 'riz',
    'Pâte rouge': 'pterouge',
    'Piron': 'piron'
  };
  const sideKey = sideKeys[sideValue];
  if (!sideKey) return;
  const id = baseId + '-' + sideKey;

  const nameFrBase = card.getAttribute('data-name-fr');
  const nameEnBase = card.getAttribute('data-name-en') || nameFrBase;
  const nameFr = `${nameFrBase} (${sideFr})`;
  const nameEn = `${nameEnBase} (${sideEn})`;
  const img = card.dataset.img;

  const ex = cart.find(i => i.id === id);
  if (ex) ex.qty++;
  else cart.push({ id, nameFr, nameEn, price, img, qty:1 });

  saveCart();
  updateCartUI();
  playAddSound();
  const name = lang === 'en' ? nameEn : nameFr;
  showCartAdded(name);
}

/* ═══ SON DE CONFIRMATION — Web Audio API, pas besoin de fichier ═══ */
let audioCtx = null;
function playAddSound() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;

    // Petit "ding" à deux notes montantes — satisfaisant, discret
    [880, 1320].forEach((freq, i) => {
      const osc  = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.12, now + i * 0.08 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.25);
    });
  } catch (e) {
    // Silencieux si le navigateur bloque l'audio sans interaction préalable
  }
}

function updateCartUI() {
  const count = cart.reduce((s,i) => s + i.qty, 0);
  const sub   = cartSubtotal();
  const headerCount = document.getElementById('cartN');
  if (headerCount) headerCount.textContent = count;
  const floatCart = document.getElementById('cartFloat');
  if (floatCart) {
    floatCart.classList.toggle('is-visible', count > 0);
    floatCart.setAttribute('aria-hidden', count > 0 ? 'false' : 'true');
    floatCart.setAttribute('tabindex', count > 0 ? '0' : '-1');
    const floatCount = document.getElementById('cartFloatCount');
    const floatTotal = document.getElementById('cartFloatTotal');
    if (floatCount) floatCount.textContent = count;
    if (floatTotal) floatTotal.textContent = fmt(sub);
  }
  const subEl = document.getElementById('cartSub');
  const totEl = document.getElementById('cartTot');
  if (subEl) subEl.textContent = fmt(sub);
  if (totEl) totEl.textContent = fmt(sub);
  const items = document.getElementById('cartItems');
  const empty = document.getElementById('cartEmpty');
  const ft    = document.getElementById('cartFt');
  if (!items) return;
  if (cart.length === 0) {
    empty.style.display = 'block';
    items.innerHTML = '';
    if (ft) ft.style.display = 'none';
    return;
  }
  empty.style.display = 'none';
  if (ft) ft.style.display = 'block';
  items.innerHTML = cart.map(item => {
    const nm = escapeReviewHtml(lang === 'en' ? item.nameEn : item.nameFr);
    const img = escapeReviewHtml(item.img || 'logo.png');
    const safeId = encodeURIComponent(String(item.id || ''));
    return `<div class="c-item">
      <img src="${img}" class="c-item-img" onerror="this.src='logo.png'" alt="${nm}">
      <div class="c-item-inf">
        <div class="c-item-nm">${nm}</div>
        <div class="c-item-pr">${fmt(item.price * item.qty)}</div>
        <div class="c-item-qty">
          <button class="qty-b" onclick="chQty(decodeURIComponent('${safeId}'),-1)">−</button>
          <span class="qty-n">${item.qty}</span>
          <button class="qty-b" onclick="chQty(decodeURIComponent('${safeId}'),1)">+</button>
        </div>
      </div>
      <button class="c-item-rm" onclick="rmItem(decodeURIComponent('${safeId}'))">✕</button>
    </div>`;
  }).join('');
}

function chQty(id, d) {
  const i = cart.find(x => x.id === id);
  if (!i) return;
  i.qty += d;
  if (i.qty <= 0) cart = cart.filter(x => x.id !== id);
  saveCart();
  updateCartUI();
}

function rmItem(id) {
  cart = cart.filter(x => x.id !== id);
  saveCart();
  updateCartUI();
  toast(lang === 'fr' ? 'Article retiré' : 'Item removed');
}

let cartAddedNoticeTimer = null;
function showCartAdded(productName) {
  let notice = document.getElementById('cartAddedNotice');
  if (!notice) {
    notice = document.createElement('div');
    notice.id = 'cartAddedNotice';
    notice.className = 'cart-added-notice';
    notice.setAttribute('role', 'status');
    notice.setAttribute('aria-live', 'polite');
    document.body.appendChild(notice);
  }
  notice.textContent = '✓ ' + productName + (lang === 'fr' ? ' ajouté au panier' : ' added to cart');
  notice.classList.remove('is-shown');
  void notice.offsetWidth;
  notice.classList.add('is-shown');
  if (cartAddedNoticeTimer) clearTimeout(cartAddedNoticeTimer);
  cartAddedNoticeTimer = setTimeout(() => notice.classList.remove('is-shown'), 2100);
}

function openCart() {
  document.getElementById('cartPn').classList.add('on');
  document.getElementById('cartOv').classList.add('on');
}
function closeCart() {
  document.getElementById('cartPn').classList.remove('on');
  document.getElementById('cartOv').classList.remove('on');
}

/* GPS livraison */
const deliveryGps={latitude:null,longitude:null,accuracy:null,map:null,marker:null};
let leafletPromise;
function loadLeaflet(){if(window.L)return Promise.resolve();if(leafletPromise)return leafletPromise;leafletPromise=new Promise((resolve,reject)=>{if(!document.querySelector('link[data-leaflet]')){const c=document.createElement('link');c.rel='stylesheet';c.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';c.dataset.leaflet='1';document.head.appendChild(c);}const s=document.createElement('script');s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});return leafletPromise;}
function setGpsPoint(lat,lon,accuracy){deliveryGps.latitude=Number(lat);deliveryGps.longitude=Number(lon);deliveryGps.accuracy=accuracy!==null&&accuracy!==undefined&&accuracy!==''&&Number.isFinite(Number(accuracy))?Number(accuracy):null;[['cLatitude','cLongitude','cAccuracy'],['recapLatitude','recapLongitude','recapAccuracy']].forEach(a=>{const x=document.getElementById(a[0]),y=document.getElementById(a[1]),z=document.getElementById(a[2]);if(x)x.value=deliveryGps.latitude;if(y)y.value=deliveryGps.longitude;if(z)z.value=deliveryGps.accuracy??'';});if(deliveryGps.map){const p=[deliveryGps.latitude,deliveryGps.longitude];if(deliveryGps.marker)deliveryGps.marker.setLatLng(p);else deliveryGps.marker=window.L.marker(p,{draggable:true}).addTo(deliveryGps.map);deliveryGps.marker.off('dragend').on('dragend',e=>{const q=e.target.getLatLng();setGpsPoint(q.lat,q.lng,null);});deliveryGps.map.setView(p,17);}document.querySelectorAll('[data-gps-status]').forEach(e=>{e.textContent=lang==='en'?'Location selected. Drag the pin to adjust it.':'Position sélectionnée. Déplacez le repère pour l’ajuster.';e.classList.add('gps-success');});document.querySelectorAll('[data-gps-link]').forEach(e=>{e.href='https://www.google.com/maps?q='+deliveryGps.latitude+','+deliveryGps.longitude;e.hidden=false;});}
async function initDeliveryMap(prefix){const id=prefix==='c'?'checkoutDeliveryMap':'recapDeliveryMap';if(!document.getElementById(id))return;await loadLeaflet();if(!deliveryGps.map){deliveryGps.map=window.L.map(id).setView([6.3703,2.3912],13);window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(deliveryGps.map);deliveryGps.map.on('click',e=>setGpsPoint(e.latlng.lat,e.latlng.lng,null));if(deliveryGps.latitude!==null)setGpsPoint(deliveryGps.latitude,deliveryGps.longitude,deliveryGps.accuracy);}setTimeout(()=>deliveryGps.map.invalidateSize(),120);}
function requestDeliveryLocation(prefix){const fr=lang==='fr',b=document.getElementById(prefix==='c'?'checkoutGpsButton':'recapGpsButton');if(!navigator.geolocation){toast(fr?'GPS indisponible sur cet appareil.':'GPS unavailable.');return;}if(b){b.disabled=true;b.textContent=fr?'Localisation…':'Locating…';}navigator.geolocation.getCurrentPosition(async p=>{try{await initDeliveryMap(prefix);}catch(e){}setGpsPoint(p.coords.latitude,p.coords.longitude,p.coords.accuracy);if(b){b.disabled=false;b.textContent=fr?'📍 Utiliser ma position GPS':'📍 Use my GPS location';}},e=>{toast(fr?(e.code===1?'Autorisez l’accès à votre position GPS.':e.code===2?'Position introuvable. Vérifiez le GPS.':'Délai dépassé. Réessayez.'):(e.code===1?'Allow GPS access.':e.code===2?'Location unavailable.':'Location timed out.'));if(b){b.disabled=false;b.textContent=fr?'📍 Utiliser ma position GPS':'📍 Use my GPS location';}},{enableHighAccuracy:true,timeout:20000,maximumAge:0});}
document.addEventListener('DOMContentLoaded',()=>[['c','checkoutGpsButton'],['recap','recapGpsButton']].forEach(a=>{const b=document.getElementById(a[1]);if(b)b.addEventListener('click',()=>requestDeliveryLocation(a[0]));}));
/* ═══ CHECKOUT ═══ */
function openCheckout() {
  if (!guardStoreOpen()) return;
  if (!cart.length) { toast(lang === 'fr' ? 'Panier vide' : 'Cart is empty'); return; }
  const sub = cartSubtotal();
  document.getElementById('mSum').innerHTML =
    cart.map(i => {
      const n = escapeReviewHtml(lang === 'en' ? i.nameEn : i.nameFr);
      return `<div class="m-row"><span>${n} × ${i.qty}</span><span>${fmt(i.price*i.qty)}</span></div>`;
    }).join('') +
    `<div class="m-tot"><span>${lang==='fr'?'Total des articles':'Items total'}</span><span>${fmt(sub)}</span></div>`;
  document.getElementById('modalOv').classList.add('on');
  if(getCheckoutFulfillment()==='delivery')initDeliveryMap('c').catch(()=>{});
}
function closeCheckout() {
  document.getElementById('modalOv').classList.remove('on');
}
function getCheckoutFulfillment() {
  return document.querySelector('input[name="checkoutFulfillment"]:checked')?.value || 'delivery';
}
function updateCheckoutFulfillmentFields() {
  const zoneGroup = document.getElementById('checkoutZoneGroup');
  const addressGroup = document.getElementById('checkoutAddressGroup');
  const gpsGroup = document.getElementById('checkoutGpsGroup');
  const zoneInput = document.getElementById('cZone');
  const addressInput = document.getElementById('cAddress');
  if (!zoneGroup || !addressGroup || !zoneInput || !addressInput) return;
  const delivery = getCheckoutFulfillment() === 'delivery';
  zoneGroup.style.display = delivery ? '' : 'none';
  addressGroup.style.display = delivery ? '' : 'none';
  if (gpsGroup) gpsGroup.style.display = delivery ? '' : 'none';
  if (delivery && document.getElementById('modalOv')?.classList.contains('on')) initDeliveryMap('c').catch(()=>{});
  zoneInput.required = delivery;
  addressInput.required = delivery;
}
document.querySelectorAll('input[name="checkoutFulfillment"]').forEach(input => input.addEventListener('change', updateCheckoutFulfillmentFields));
updateCheckoutFulfillmentFields();
const checkoutOverlay = document.getElementById('modalOv');
if (checkoutOverlay) checkoutOverlay.addEventListener('click', e => {
  if (e.target === checkoutOverlay) closeCheckout();
});

function sendOrder() {
  if (!guardStoreOpen()) return;
  const name = document.getElementById('cName').value.trim();
  const fulfillment = getCheckoutFulfillment();
  const zone = document.getElementById('cZone').value.trim();
  const address = document.getElementById('cAddress').value.trim();
  const phone = document.getElementById('cPhone').value.trim();
  const note = document.getElementById('cNote').value.trim();
  const fr = lang === 'fr';
  if (!name) { toast(fr ? '⚠️ Entrez votre nom' : '⚠️ Enter your name'); return; }
  if (fulfillment === 'delivery' && zone.length < 2) { toast(fr ? '⚠️ Saisissez un quartier valide (au moins 2 caractères).' : '⚠️ Enter a valid area (at least 2 characters).'); return; }
  if (fulfillment === 'delivery' && address.length < 5) { toast(fr ? '⚠️ Ajoutez une adresse précise (rue, maison ou repère — au moins 5 caractères).' : '⚠️ Add a specific address (street, house or landmark — at least 5 characters).'); return; }
  if (!phone) { toast(fr ? '⚠️ Entrez votre téléphone' : '⚠️ Enter your phone'); return; }
  const sub = cartSubtotal();
  showReceipt({ name, zone, address, phone, note, latitude:fulfillment==='delivery'?deliveryGps.latitude:null, longitude:fulfillment==='delivery'?deliveryGps.longitude:null, accuracy:fulfillment==='delivery'?deliveryGps.accuracy:null, items: [...cart], subtotal: sub, fr, fulfillment, deliveryFee: fulfillment === 'delivery' ? DELIVERY_FEE : 0 });
  closeCheckout();
}

/* ═══ MESSAGE WHATSAPP SELON LE MODE DE RÉCEPTION ═══ */
function getMomoWithdrawalFee(amount) {
  const tiers = [
    [500, 50], [5000, 125], [10000, 225], [20000, 375],
    [50000, 700], [100000, 1000], [200000, 2000],
    [300000, 3000], [500000, 3500], [2000000, 5000]
  ];
  const tier = tiers.find(([limit]) => amount <= limit);
  return tier ? tier[1] : 0;
}

/* ═══ MESSAGE WHATSAPP SELON LE MODE DE RÉCEPTION ET DE PAIEMENT ═══ */
function buildReceiptWhatsAppMessage(order) {
  const fr = order.fr;
  const isDelivery = order.fulfillment === 'delivery';
  const fee = isDelivery ? DELIVERY_FEE : 0;
  const orderTotal = order.subtotal + fee;
  const isMomo = order.paymentMethod === 'momo';
  const withdrawalFee = isMomo ? (Number.isFinite(order.withdrawalFee) ? order.withdrawalFee : getMomoWithdrawalFee(orderTotal)) : 0;
  const amountToSend = orderTotal + withdrawalFee;

  let msg = fr
    ? 'Bonjour OlaPrestige,\n\nJe souhaite passer une commande. Voici les détails :\n\n'
    : 'Hello OlaPrestige,\n\nI would like to place an order. Here are the details:\n\n';

  if (order.reference) msg += `🔖 *${fr ? 'Référence de suivi' : 'Tracking reference'} :* ${order.reference}\n`;
  msg += `👤 *${fr ? 'Mon nom' : 'My name'} :* ${order.name}\n`;
  if (isDelivery) msg += `📍 *${fr ? 'Mon quartier' : 'My area'} :* ${order.zone}\n`;
  msg += `📞 *${fr ? 'Mon numéro' : 'My phone number'} :* ${order.phone}\n`;
  if (isDelivery && order.address) msg += `🏠 *${fr ? 'Mon adresse' : 'My address'} :* ${order.address}\n`;
  if (isDelivery && order.latitude !== null && order.latitude !== undefined && order.longitude !== null && order.longitude !== undefined) {
    msg += `🗺️ *${fr ? 'Ma position GPS' : 'My GPS location'} :* https://www.google.com/maps?q=${order.latitude},${order.longitude}\n`;
  }

  msg += `\n🍽️ *${fr ? 'Les articles que je souhaite commander' : 'Items I would like to order'} :*\n`;
  order.items.forEach(item => {
    const name = fr ? item.nameFr : item.nameEn;
    msg += `• ${name} × ${item.qty} — ${fmt(item.price * item.qty)}\n`;
  });

  msg += `\n💰 *${fr ? 'Sous-total' : 'Subtotal'} :* ${fmt(order.subtotal)}`;
  msg += `\n${isDelivery ? '🚚' : '🏪'} *${fr ? 'Réception souhaitée' : 'Preferred fulfillment'} :* ${isDelivery ? (fr ? 'Livraison' : 'Delivery') : (fr ? 'Retrait sur place' : 'Pickup')}`;
  msg += `\n*${fr ? 'Frais de livraison' : 'Delivery fee'} :* ${fmt(fee)}`;
  msg += `\n💳 *${fr ? 'Paiement choisi' : 'Payment method'} :* ${isMomo ? 'MTN MoMo' : (fr ? 'Espèces (à la livraison ou au retrait)' : 'Cash (on delivery or pickup)')}`;
  msg += `\n*${fr ? 'Total de ma commande' : 'My order total'} :* ${fmt(orderTotal)}`;

  if (isMomo) {
    msg += `\n*${fr ? 'Frais de retrait MTN' : 'MTN withdrawal fee'} :* ${fmt(withdrawalFee)}`;
    msg += `\n📲 *${fr ? 'Montant que je dois envoyer' : 'Amount I need to send'} :* ${fmt(amountToSend)}`;
    msg += '\n*MTN MoMo : 01 52 37 22 75*';
  }

  if (isDelivery) {
    msg += `\n\n${fr ? 'Pourriez-vous me confirmer la disponibilité des articles et le délai estimé de préparation et de livraison ?' : 'Could you please confirm item availability and the estimated preparation and delivery time?'}`;
  } else {
    msg += `\n\n${fr ? 'Pourriez-vous me confirmer la disponibilité des articles et la prise en charge de ma commande ?' : 'Could you please confirm item availability and acceptance of my order?'}`;
  }
  if (order.note) msg += `\n\n📝 *${fr ? 'Ma note' : 'My note'} :* ${order.note}`;
  msg += `\n\n${fr ? 'Merci !' : 'Thank you!'}`;
  msg += '\n\n_olaprestige.rodrichchoco-24f.workers.dev_';
  return msg;
}

/* ═══ REÇU DE COMMANDE VISUEL ═══ */
function showReceipt(order) {
  const overlay = document.createElement('div');
  overlay.className = 'receipt-overlay';
  overlay.id = 'receiptOverlay';

  const orderNum = 'OP' + Date.now().toString().slice(-6);
  order.reference = orderNum;
  const dateStr = new Date().toLocaleDateString(order.fr ? 'fr-FR' : 'en-US', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });

  const itemsHtml = order.items.map(i => {
    const nm = escapeReviewHtml(order.fr ? i.nameFr : i.nameEn);
    return `<div class="receipt-item">
      <span class="receipt-item-nm">${nm} <span class="receipt-item-qty">×${i.qty}</span></span>
      <span class="receipt-item-pr">${fmt(i.price * i.qty)}</span>
    </div>`;
  }).join('');

  overlay.innerHTML = `
    <div class="receipt-card">
      <div class="receipt-header">
        <img src="logo.png" alt="OlaPrestige" class="receipt-logo">
        <div class="receipt-brand">OlaPrestige</div>
        <div class="receipt-tagline">${order.fr ? 'Le goût en abondance' : 'Taste in abundance'}</div>
      </div>

      <div class="receipt-check">
        <span>✓</span>
      </div>
      <h3 class="receipt-title">${order.fr ? 'Commande prête à être envoyée' : 'Order ready to send'}</h3>
      <p class="receipt-num">${order.fr ? 'Référence' : 'Reference'} : <strong id="receiptOrderReference">${orderNum}</strong></p>
      <p class="receipt-date">${dateStr}</p>
      <p class="receipt-footer-note">${order.fr ? 'Votre demande est enregistrée. Elle reste en attente de votre message WhatsApp et de la confirmation de notre équipe.' : 'Your request is saved and is awaiting your WhatsApp message and confirmation from our team.'}</p>

      <div class="receipt-divider"></div>

      <div class="receipt-client">
        <div><span>${order.fr ? 'Client' : 'Customer'}</span><strong>${escapeReviewHtml(order.name)}</strong></div>
        ${order.fulfillment === 'delivery' ? `<div><span>${order.fr ? 'Quartier' : 'Area'}</span><strong>${escapeReviewHtml(order.zone)}</strong></div><div><span>${order.fr ? 'Adresse' : 'Address'}</span><strong>${escapeReviewHtml(order.address)}</strong></div>` : ''}
        <div><span>${order.fr ? 'Téléphone' : 'Phone'}</span><strong>${escapeReviewHtml(order.phone)}</strong></div>
      </div>

      <div class="receipt-divider"></div>

      ${order.fulfillment ? `<div class="receipt-fulfillment">
        <strong>${order.fr ? 'Mode de réception choisi' : 'Selected fulfillment'}</strong>
        <p>${order.fulfillment === 'delivery' ? '🚚 ' + (order.fr ? 'Livraison' : 'Delivery') : '🏪 ' + (order.fr ? 'Retrait sur place' : 'Pickup')}</p>
      </div>` : `<div class="receipt-fulfillment">
        <strong>${order.fr ? 'Comment souhaitez-vous recevoir votre commande ?' : 'How would you like to receive your order?'}</strong>
        <label><input type="radio" name="receiptFulfillment" value="delivery"> 🚚 ${order.fr ? 'Livraison' : 'Delivery'} (+1 000 FCFA)</label>
        <label><input type="radio" name="receiptFulfillment" value="pickup"> 🏪 ${order.fr ? 'Retrait sur place' : 'Pickup'} (0 FCFA)</label>
        <small id="receiptFulfillmentHint">${order.fr ? 'Sélectionnez une option pour calculer le total.' : 'Choose an option to calculate the total.'}</small>
      </div>`}
      
      <div class="receipt-divider"></div>

      <div class="receipt-fulfillment">
        <strong>${order.fr ? 'Comment souhaitez-vous payer ?' : 'How would you like to pay?'}</strong>
        <label><input type="radio" name="receiptPayment" value="cash"> 💵 ${order.fr ? 'Espèces à la livraison ou au retrait' : 'Cash on delivery or pickup'}</label>
        <label><input type="radio" name="receiptPayment" value="momo"> 📱 MTN MoMo</label>
        <small id="receiptPaymentHint">${order.fr ? 'Choisissez un mode de paiement.' : 'Choose a payment method.'}</small>
      </div>

      <div class="receipt-divider"></div>

      <div class="receipt-items">${itemsHtml}</div>

      <div class="receipt-divider"></div>

      <div class="receipt-total-row">
        <span>${order.fr ? 'Sous-total' : 'Subtotal'}</span>
        <span>${fmt(order.subtotal)}</span>
      </div>
      <div class="receipt-total-row" id="receiptDeliveryRow">
        <span>${order.fr ? 'Frais de livraison' : 'Delivery fee'}</span>
        <span id="receiptDeliveryFee">${order.fr ? 'À choisir' : 'Choose an option'}</span>
      </div>
      <div class="receipt-total-row" id="receiptWithdrawalRow" style="display:none">
        <span>${order.fr ? 'Frais de retrait MTN' : 'MTN withdrawal fee'}</span>
        <span id="receiptWithdrawalFee">—</span>
      </div>
      <div class="receipt-total-row receipt-total-main">
        <strong id="receiptGrandLabel">${order.fr ? 'Total estimé' : 'Estimated total'}</strong>
        <strong id="receiptGrandTotal">${order.fr ? 'À confirmer' : 'To be confirmed'}</strong>
      </div>

      <div class="receipt-footer-note" id="receiptMomoDetails" style="display:none;text-align:left">
        <strong>MTN MoMo — 01 52 37 22 75</strong><br>
      </div>

      <button class="btn-wa receipt-wa-btn" id="receiptWaBtn" disabled style="opacity:.5;cursor:not-allowed">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
        <span>${order.fr ? 'Envoyer sur WhatsApp' : 'Send on WhatsApp'}</span>
      </button>
      <button class="receipt-close-btn" id="receiptCloseBtn">${order.fr ? 'Fermer' : 'Close'}</button>
    </div>`;

  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => overlay.classList.add('open'));

  const receiptWaBtn = document.getElementById('receiptWaBtn');
  const updateReceiptTotals = () => {
    if (!order.fulfillment) return;
    const orderTotal = order.subtotal + (order.fulfillment === 'delivery' ? DELIVERY_FEE : 0);
    const isMomo = order.paymentMethod === 'momo';
    const withdrawalFee = isMomo ? getMomoWithdrawalFee(orderTotal) : 0;
    const finalTotal = orderTotal + withdrawalFee;
    document.getElementById('receiptDeliveryFee').textContent = fmt(order.deliveryFee || 0);
    document.getElementById('receiptWithdrawalRow').style.display = isMomo ? 'flex' : 'none';
    document.getElementById('receiptWithdrawalFee').textContent = fmt(withdrawalFee);
    document.getElementById('receiptGrandLabel').textContent = isMomo
      ? (order.fr ? 'Montant à envoyer' : 'Amount to send')
      : (order.fr ? 'Total à payer' : 'Amount due');
    document.getElementById('receiptGrandTotal').textContent = fmt(finalTotal);
    document.getElementById('receiptMomoDetails').style.display = isMomo ? 'block' : 'none';
    order.withdrawalFee = withdrawalFee;
    order.amountToSend = finalTotal;
    order.waMsg = buildReceiptWhatsAppMessage(order);
    const ready = Boolean(order.fulfillment && order.paymentMethod);
    receiptWaBtn.disabled = !ready;
    receiptWaBtn.style.opacity = ready ? '1' : '.5';
    receiptWaBtn.style.cursor = ready ? 'pointer' : 'not-allowed';
  };

  document.querySelectorAll('input[name="receiptFulfillment"]').forEach(input => {
    input.addEventListener('change', () => {
      const isDelivery = input.value === 'delivery';
      const fee = isDelivery ? DELIVERY_FEE : 0;
      order.fulfillment = isDelivery ? 'delivery' : 'pickup';
      order.deliveryFee = fee;
      document.getElementById('receiptFulfillmentHint').textContent = isDelivery
        ? (order.fr ? 'Livraison sélectionnée : 1 000 FCFA seront ajoutés.' : 'Delivery selected: 1,000 FCFA will be added.')
        : (order.fr ? 'Retrait sélectionné : aucun frais de livraison.' : 'Pickup selected: no delivery fee.');
      updateReceiptTotals();
    });
  });

  document.querySelectorAll('input[name="receiptPayment"]').forEach(input => {
    input.addEventListener('change', () => {
      order.paymentMethod = input.value;
      document.getElementById('receiptPaymentHint').textContent = input.value === 'momo'
        ? (order.fr ? 'Frais de retrait MTN calculés selon le montant de la commande.' : 'MTN withdrawal fee calculated from the order amount.')
        : (order.fr ? 'Aucun frais MoMo ne sera ajouté.' : 'No MoMo fee will be added.');
      updateReceiptTotals();
    });
  });

  if (order.fulfillment) updateReceiptTotals();

  receiptWaBtn.addEventListener('click', async () => {
    if (!guardStoreOpen()) return;
    if (!order.fulfillment || !order.paymentMethod) {
      toast(order.fr ? '⚠️ Choisissez le mode de réception et de paiement.' : '⚠️ Choose fulfillment and payment.');
      return;
    }
    // Ouvrir immédiatement une fenêtre vide pour éviter le blocage des pop-ups
    // pendant l'enregistrement réseau de la commande.
    const waWindow = window.open('about:blank', '_blank');
    if (!waWindow) {
      toast(order.fr ? 'Autorisez les fenêtres contextuelles pour continuer. Votre panier est conservé.' : 'Allow pop-ups to continue. Your cart is preserved.');
      return;
    }
    receiptWaBtn.disabled = true;
    const label = receiptWaBtn.querySelector('span');
    const previousLabel = label ? label.textContent : '';
    if (label) label.textContent = order.fr ? 'Enregistrement de la commande…' : 'Saving your order…';
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: {'Content-Type':'application/json','Accept':'application/json'},
        body: JSON.stringify({
          name: order.name,
          phone: order.phone,
          fulfillment: order.fulfillment,
          zone: order.zone,
          address: order.address,
          latitude: order.latitude,
          longitude: order.longitude,
          accuracy: order.accuracy,
          note: order.note,
          paymentMethod: order.paymentMethod,
          items: order.items.map(item => ({id:item.id,qty:item.qty}))
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success || !data.reference) {
        throw new Error(data.error || 'order_creation_failed');
      }
      order.reference = data.reference;
      order.items = Array.isArray(data.items) ? data.items : order.items;
      const referenceDisplay = document.getElementById('receiptOrderReference');
      if (referenceDisplay) referenceDisplay.textContent = data.reference;
      order.subtotal = data.subtotal;
      order.deliveryFee = data.deliveryFee;
      order.withdrawalFee = data.momoWithdrawalFee || 0;
      order.waMsg = buildReceiptWhatsAppMessage(order);
      waWindow.location.href = 'https://wa.me/2290152372275?text=' + encodeURIComponent(order.waMsg);
      cart = [];
      saveCart();
      updateCartUI();
      if (typeof renderRecapPage === 'function') renderRecapPage();
      closeCart();
      closeReceipt();
    } catch (error) {
      waWindow.close();
      const messages = {
        invalid_origin: 'Rechargez la page OlaPrestige puis réessayez.',
        invalid_order_item: 'Un article du panier n’est plus disponible. Actualisez le menu.',
        invalid_customer: 'Vérifiez votre nom et votre numéro de téléphone.',
        delivery_details_required: 'Vérifiez vos informations de livraison.',
        delivery_zone_required: 'Précisez votre quartier (au moins 2 caractères).',
        delivery_address_required: 'Précisez votre adresse : rue, maison ou repère (au moins 5 caractères).',
        order_rate_limited: 'Plusieurs commandes récentes ont été détectées. Contactez-nous sur WhatsApp.',
        service_unavailable: 'Le service de commande est momentanément indisponible.'
      };
      const message = messages[error.message] || (order.fr
        ? 'Impossible d’enregistrer la commande. Votre panier est conservé. Réessayez.'
        : 'Unable to save the order. Your cart is preserved. Please try again.');
      toast(message);
    } finally {
      receiptWaBtn.disabled = false;
      if (label && label.isConnected) label.textContent = previousLabel;
    }
  });

  const closeReceipt = () => {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => overlay.remove(), 300);
  };
  document.getElementById('receiptCloseBtn').addEventListener('click', closeReceipt);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeReceipt(); });
}

/* ═══ RECHERCHE ═══ */
function doSearch(presetQuery) {
  const input = document.getElementById('srchIn');
  const q = (presetQuery !== undefined ? presetQuery : input.value).trim().toLowerCase();
  if (!q) return;

  const isMenuPage = document.body.dataset.page === 'menu';
  let found = false;

  document.querySelectorAll('.p-card').forEach(c => {
    const fr = (c.getAttribute('data-name-fr')||'').toLowerCase();
    const en = (c.getAttribute('data-name-en')||'').toLowerCase();
    if (fr.includes(q) || en.includes(q)) {
      const sec = c.closest('.p-sec');
      if (sec) sec.scrollIntoView({behavior:'smooth',block:'center'});
      else c.scrollIntoView({behavior:'smooth',block:'center'});
      c.style.outline = '2px solid #C9A84C';
      c.style.outlineOffset = '3px';
      setTimeout(() => { c.style.outline=''; c.style.outlineOffset=''; }, 2000);
      found = true;
    }
  });

  if (!found) {
    if (!isMenuPage) {
      // Sur l'Accueil : rediriger vers la carte complète avec la recherche
      window.location.href = 'menu.html?q=' + encodeURIComponent(q);
      return;
    }
    toast(lang==='fr' ? `Aucun résultat pour "${q}"` : `No results for "${q}"`);
  }
}

const searchInput = document.getElementById('srchIn');
if (searchInput) searchInput.addEventListener('keypress', e => { if(e.key==='Enter') doSearch(); });

// Si on arrive sur menu.html avec ?q=..., lancer la recherche automatiquement
(function autoSearchFromQuery() {
  if (document.body.dataset.page !== 'menu') return;
  const params = new URLSearchParams(window.location.search);
  const q = params.get('q');
  if (q) {
    document.getElementById('srchIn').value = q;
    setTimeout(() => doSearch(q), 300);
  }
})();

/* ═══ NAV ACTIVE ═══ */
const secs = document.querySelectorAll('.p-sec');
const lks  = document.querySelectorAll('.cat-lk');
const navObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting)
      lks.forEach(l => l.classList.toggle('on', l.dataset.cat === e.target.id));
  });
}, { threshold:0.2, rootMargin:'-120px 0px -50% 0px' });
secs.forEach(s => navObs.observe(s));

/* ═══ ANIMATIONS SCROLL — cascade fluide par groupe de grille ═══ */
const animObs = new IntersectionObserver((entries, obs) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      // Calcule la position de l'élément dans SA propre grille (pas globale)
      // pour un effet de cascade cohérent même si plusieurs grilles apparaissent ensemble
      const parent = e.target.parentElement;
      const siblings = parent ? Array.from(parent.children).filter(c => c === e.target || (c.classList.contains('p-card') || c.classList.contains('avis-card'))) : [e.target];
      const localIndex = siblings.indexOf(e.target);
      const delay = Math.min(localIndex, 5) * 80;
      setTimeout(() => e.target.classList.add('vis'), delay);
      obs.unobserve(e.target);
    }
  });
}, { threshold:0.12, rootMargin:'0px 0px -40px 0px' });
document.querySelectorAll('.p-card, .avis-card').forEach(el => animObs.observe(el));

/* ═══ UTILS ═══ */
function fmt(n) { return n.toLocaleString('fr-FR') + ' FCFA'; }
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('on');
  setTimeout(() => t.classList.remove('on'), 2800);
}

/* ═══ ACCESSIBILITÉ — Fermeture clavier (Échap) ═══ */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const cart = document.getElementById('cartPn');
    const modal = document.getElementById('modalOv');
    if (modal && modal.classList.contains('on')) {
      closeCheckout();
    } else if (cart && cart.classList.contains('on')) {
      closeCart();
    }
  }
});
/* ═══ PROPOSITION DE PLAT ═══ */
function sendSuggestion() {
  const name   = document.getElementById('sugName').value.trim();
  const dish   = document.getElementById('sugDish').value.trim();
  const desc   = document.getElementById('sugDesc').value.trim();
  const budget = document.getElementById('sugBudget').value.trim();
  const fr = lang === 'fr';

  if (!name) { toast(fr ? '⚠️ Entrez votre nom' : '⚠️ Enter your name'); return; }
  if (!dish) { toast(fr ? '⚠️ Entrez le nom du plat' : '⚠️ Enter the dish name'); return; }

  let msg = `Bonjour OlaPrestige,\n\n✦ *${fr ? 'PROPOSITION DE PLAT' : 'DISH SUGGESTION'}*\n`;
  msg += `👤 *${fr ? 'Nom' : 'Name'} :* ${name}\n`;
  msg += `🍽️ *${fr ? 'Plat proposé' : 'Suggested dish'} :* ${dish}\n`;
  if (desc)   msg += `📝 *${fr ? 'Description' : 'Description'} :* ${desc}\n`;
  if (budget) msg += `💰 *${fr ? 'Budget proposé' : 'Proposed budget'} :* ${budget} FCFA\n`;
  msg += `\n\n${fr ? 'Merci d’étudier cette proposition et de me faire un retour.' : 'Please review this suggestion and let me know your feedback.'}`;
  msg += `\n\n_olaprestige.rodrichchoco-24f.workers.dev_`;

  window.open('https://wa.me/2290152372275?text=' + encodeURIComponent(msg), '_blank');

  document.getElementById('sugName').value = '';
  document.getElementById('sugDish').value = '';
  document.getElementById('sugDesc').value = '';
  document.getElementById('sugBudget').value = '';

  // Affiche la vraie section de confirmation sur la page (au lieu d'un simple toast)
  const form    = document.getElementById('suggestForm');
  const success = document.getElementById('suggestSuccess');
  if (form)    form.style.display = 'none';
  if (success) {
    success.style.display = 'block';
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function resetSuggestForm() {
  const form    = document.getElementById('suggestForm');
  const success = document.getElementById('suggestSuccess');
  if (success) success.style.display = 'none';
  if (form)    form.style.display = '';
}

/* ═══ BOUTON RETOUR EN HAUT ═══ */
(function initBackTop() {
  const btn = document.createElement('button');
  btn.className = 'back-top';
  btn.setAttribute('aria-label', 'Retour en haut');
  btn.innerHTML = '↑';
  btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  document.body.appendChild(btn);

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
})();

/* ═══ SCROLL TO TOP ═══ */
const scrollTopBtn = document.getElementById('scrollTop');
if (scrollTopBtn) {
  window.addEventListener('scroll', () => {
    scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
  });
}

/* ═══ BURGER MENU PREMIUM ═══ */
function toggleBurger() {
  const btn   = document.getElementById('burgerBtn');
  const nav   = document.getElementById('catNavIn');
  const wrap  = document.getElementById('catNav');
  const chef  = document.getElementById('chefFloat');
  const fab   = document.querySelector('.wa-float');
  const hdr   = document.getElementById('hdr');
  const topb  = document.querySelector('.topbar');
  if (!btn || !nav) return;
  const isOpening = !nav.classList.contains('open');
  btn.classList.toggle('open');
  nav.classList.toggle('open');
  if (wrap) wrap.classList.toggle('menu-open', isOpening);
  if (chef) chef.style.display = isOpening ? 'none' : '';
  if (fab)  fab.style.display  = isOpening ? 'none' : '';
  if (hdr)  hdr.style.visibility  = isOpening ? 'hidden' : '';
  if (topb) topb.style.visibility = isOpening ? 'hidden' : '';
  document.body.style.overflow = isOpening ? 'hidden' : '';
}

// Fermer le burger quand on clique sur un lien
document.querySelectorAll('.cat-lk').forEach(lk => {
  lk.addEventListener('click', () => {
    const btn  = document.getElementById('burgerBtn');
    const nav  = document.getElementById('catNavIn');
    const wrap = document.getElementById('catNav');
    const chef = document.getElementById('chefFloat');
    const fab  = document.querySelector('.wa-float');
    const hdr  = document.getElementById('hdr');
    const topb = document.querySelector('.topbar');
    if (btn)  btn.classList.remove('open');
    if (nav)  nav.classList.remove('open');
    if (wrap) wrap.classList.remove('menu-open');
    if (chef) chef.style.display = '';
    if (fab)  fab.style.display  = '';
    if (hdr)  hdr.style.visibility  = '';
    if (topb) topb.style.visibility = '';
    document.body.style.overflow = '';
  });
});

/* ═══ MUSIQUE D'AMBIANCE ═══ */
let musicPlaying = false;

function toggleMusic() {
  const audio = document.getElementById('bgMusic');
  const btn   = document.getElementById('musicBtn');
  if (!audio || !btn) return;

  if (musicPlaying) {
    audio.pause();
    btn.classList.remove('on', 'music-on');
    btn.title = "Activer la musique d'ambiance";
    musicPlaying = false;
  } else {
    audio.volume = 0.25;
    audio.play().then(() => {
      btn.classList.add('on', 'music-on');
      btn.title = "Couper la musique";
      musicPlaying = true;
    }).catch(() => {
      showToast('🎵 Cliquez à nouveau pour activer la musique');
    });
  }
}

/* ═══ MODE SOMBRE / CLAIR ═══ */
function toggleTheme() {
  const isLight = document.body.classList.toggle('light-mode');
  localStorage.setItem('ola-theme', isLight ? 'light' : 'dark');
  updateThemeIcon(isLight);
  showToast(isLight ? '☀️ Mode clair activé' : '🌙 Mode sombre activé');
}

function updateThemeIcon(isLight) {
  const icon = document.getElementById('themeIcon');
  if (!icon) return;
  icon.innerHTML = isLight
    ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
    : '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
}

// Appliquer le thème sauvegardé
(function applyTheme() {
  const saved = localStorage.getItem('ola-theme');
  if (saved === 'light') {
    document.body.classList.add('light-mode');
    updateThemeIcon(true);
  }
})();

/* ═══ COUNTDOWN LIVRAISON ═══ */
function updateCountdown() {
  const bar = document.getElementById('countdownBar');
  if (bar) bar.classList.add('hidden');
}

/* ═══ NOTIFICATION FORMULE FAMILLE ═══ */
function notifyFamilyLaunch() {
  const phoneInput = document.getElementById('familyPhone');
  const form       = document.getElementById('familyNotifyForm');
  const success    = document.getElementById('familyNotifySuccess');
  if (!phoneInput) return;

  const phone = phoneInput.value.trim();
  const isEn  = typeof lang !== 'undefined' && lang === 'en';

  if (!phone) {
    showToast(isEn ? '⚠️ Enter your phone number' : '⚠️ Entrez votre numéro de téléphone');
    return;
  }

  // Enregistrement local (persiste même après rechargement)
  try {
    const list = JSON.parse(localStorage.getItem('ola-family-notify') || '[]');
    list.push({ phone, date: new Date().toISOString() });
    localStorage.setItem('ola-family-notify', JSON.stringify(list));
  } catch (e) {}

  // Notifier aussi OlaPrestige via WhatsApp pour suivi manuel
  const msg = isEn
    ? `🔔 *FAMILY COMBO — Launch notification request*\\n\\nPhone: ${phone}\\n\\n_Sent automatically from olaprestige.rodrichchoco-24f.workers.dev_`
    : `🔔 *FORMULE FAMILLE — Demande d'avertissement*\\n\\nTéléphone : ${phone}\\n\\n_Envoyé automatiquement depuis olaprestige.rodrichchoco-24f.workers.dev_`;

  // On n'ouvre pas WhatsApp automatiquement pour ne pas interrompre l'utilisateur —
  // on affiche juste la confirmation. Le lien reste disponible si besoin plus tard.

  if (form)    form.style.display = 'none';
  if (success) success.style.display = 'flex';

  showToast(isEn ? '✓ You will be notified!' : '✓ Vous serez averti(e) !');
}

/* ═══ TRANSITIONS DE PAGE FLUIDES ═══ */
(function pageTransitions() {
  // Overlay d'entrée — s'estompe automatiquement au chargement (géré en CSS)
  const fadeIn = document.createElement('div');
  fadeIn.id = 'pageFadeOverlay';
  document.body.appendChild(fadeIn);
  setTimeout(() => { if (fadeIn) fadeIn.remove(); }, 400);

  // Overlay de sortie — fondu vers noir avant de changer de page
  const fadeOut = document.createElement('div');
  fadeOut.className = 'page-transition-out';
  fadeOut.id = 'pageFadeOutOverlay';
  document.body.appendChild(fadeOut);

  function resetFadeOut() {
    fadeOut.classList.remove('active');
  }

  // Intercepter les clics sur les liens internes du même site (pas les ancres #, pas les liens externes)
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;

    const href = link.getAttribute('href');
    if (!href) return;
    if (href.startsWith('#')) return;                  // ancre locale — pas de transition
    if (href.startsWith('http') && !href.includes(location.hostname)) return; // lien externe
    if (link.target === '_blank') return;               // ouverture nouvel onglet
    if (href.startsWith('tel:') || href.startsWith('mailto:')) return;

    // C'est un lien interne classique (ex: menu.html, galerie.html...)
    e.preventDefault();
    fadeOut.classList.add('active');
    setTimeout(() => { window.location.href = href; }, 260);
  });

  // CRUCIAL : retirer l'overlay noir quand on revient via le bouton retour du navigateur
  // (la page peut être restaurée depuis le cache — 'pageshow' se déclenche aussi dans ce cas)
  window.addEventListener('pageshow', resetFadeOut);
  // Sécurité supplémentaire si jamais l'overlay restait bloqué pour une autre raison
  window.addEventListener('load', resetFadeOut);
  document.addEventListener('DOMContentLoaded', resetFadeOut);
})();

/* ═══ REVEAL AU SCROLL — sections et cartes produits ═══ */
(function initRevealSections() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = document.querySelectorAll(
    '.reveal-up, .reveal-left, .reveal-right, .reveal-scale, ' +
    '.p-card, .pizza-item, .drink-card, .avis-card, .evt-card, ' +
    '.gal-item, .form-card, .fid-card, .chef-val-card, .trust, .cat-hd, .menu-banner-in'
  );

  if (reduceMotion || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('vis'));
    return;
  }

  const revealObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('vis');
      obs.unobserve(entry.target);
    });
  }, { threshold:0.08, rootMargin:'0px 0px -35px 0px' });

  targets.forEach((el, index) => {
    if (!el.classList.contains('reveal-up') &&
        !el.classList.contains('reveal-left') &&
        !el.classList.contains('reveal-right') &&
        !el.classList.contains('reveal-scale')) {
      el.classList.add('reveal-up');
    }
    el.style.setProperty('--reveal-delay', Math.min(index % 4, 3) * 65 + 'ms');
    revealObs.observe(el);
  });
})();

/* Micro-animation du compteur panier à chaque mise à jour. */
(function animateCartCounter() {
  const badge = document.getElementById('cartN');
  if (!badge || !('MutationObserver' in window)) return;
  const pulse = () => {
    badge.classList.remove('cart-count-pop');
    void badge.offsetWidth;
    badge.classList.add('cart-count-pop');
  };
  new MutationObserver(pulse).observe(badge, { childList:true, characterData:true, subtree:true });
})();

/* ═══ LIGHTBOX VIDÉO PRODUIT ═══ */
function openVideoLightbox(src) {
  const overlay = document.getElementById('videoLightbox');
  const player  = document.getElementById('videoLightboxPlayer');
  if (!overlay || !player) return;
  player.src = src;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  player.play().catch(() => {});
}

function closeVideoLightbox() {
  const overlay = document.getElementById('videoLightbox');
  const player  = document.getElementById('videoLightboxPlayer');
  if (!overlay || !player) return;
  player.pause();
  player.src = '';
  overlay.classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const overlay = document.getElementById('videoLightbox');
    if (overlay && overlay.classList.contains('open')) closeVideoLightbox();
  }
});

/* Ajout au panier depuis OlaBot après confirmation explicite du client. */
window.olabotAddItems=function(items){
 if(!Array.isArray(items)||!items.length)return false;
 items.forEach(item=>{
  const price=Number(item.price),qty=Number(item.qty);
  if(!item||typeof item.id!=='string'||!Number.isFinite(price)||price<=0||!Number.isInteger(qty)||qty<1||qty>10)return;
  const existing=cart.find(row=>row.id===item.id);
  if(existing)existing.qty+=qty;
  else cart.push({id:item.id,nameFr:String(item.nameFr||''),nameEn:String(item.nameEn||item.nameFr||''),price,img:String(item.img||'logo.png'),qty});
 });
 saveCart();updateCartUI();playAddSound();openCart();toast(lang==='en'?'Items added to your cart':'Articles ajoutés au panier');return true;
};


/* ═══════════ CARROUSEL À LA UNE ═══════════ */
(function initFeaturedCarousel() {
 const stage=document.getElementById('featuredSlider');
 if(!stage)return;
 const hero=document.getElementById('featuredHeroPhoto');
 const cards=Array.from(stage.querySelectorAll('.featured-info-card'));
 const dots=Array.from(stage.querySelectorAll('.featured-dot'));
 const track=document.getElementById('featuredInfoTrack');
 const prev=document.getElementById('featuredPrev'),next=document.getElementById('featuredNext');
 if(!hero||!cards.length)return;
 let active=0,timer=null,touchX=0;
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function render(i){
  active=(i+cards.length)%cards.length;
  const card=cards[active],src=card.dataset.image;
  hero.style.opacity='0.25';
  window.setTimeout(()=>{hero.src=src;hero.alt=card.dataset.alt||'';hero.style.opacity='1';},140);
  cards.forEach((c,n)=>c.classList.toggle('is-active',n===active));
  dots.forEach((d,n)=>d.classList.toggle('is-active',n===active));
  const cardWidth=cards[0].getBoundingClientRect().width;
  const gap=parseFloat(getComputedStyle(track).gap)||0;
  const viewport=stage.querySelector('.featured-info-viewport').clientWidth;
  let x=active*(cardWidth+gap)-Math.max(0,(viewport-cardWidth)*0.08);
  x=Math.min(x,track.scrollWidth-viewport);
  track.style.transform='translateX('+(-Math.max(0,x))+'px)';
 }
 function stop(){if(timer)clearInterval(timer);timer=null}
 function start(){stop();if(!reduce&&!document.hidden)timer=setInterval(()=>render(active+1),5000)}
 prev?.addEventListener('click',()=>{render(active-1);start()});
 next?.addEventListener('click',()=>{render(active+1);start()});
 dots.forEach((d,i)=>d.addEventListener('click',()=>{render(i);start()}));
 stage.addEventListener('mouseenter',stop);stage.addEventListener('mouseleave',start);
 stage.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;stop()},{passive:true});
 stage.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>45)render(active+(dx<0?1:-1));start()},{passive:true});
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
 window.addEventListener('resize',()=>render(active));
 render(0);start();
})();;;
