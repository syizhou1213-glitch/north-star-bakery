'use strict';
const products = [
  { id: 'loaf', name: 'Signature Loaf', category: 'Breads', price: 8 },
  { id: 'cookie', name: 'Cookie', category: 'Pastries', price: 3 },
  { id: 'cake', name: 'Celebration Cake', category: 'Cakes', price: 35 }
];
const key = 'north-star-task4';
const $ = id => document.getElementById(id);
function loadState() {
  try { return JSON.parse(localStorage.getItem(key)) || {}; }
  catch { return {}; }
}
const saved = loadState();
let cart = Array.isArray(saved.cart) ? saved.cart.filter(item => products.some(p => p.id === item.id) && Number.isInteger(item.qty) && item.qty > 0 && item.qty <= 99) : [];
let category = ['All','Breads','Pastries','Cakes'].includes(saved.category) ? saved.category : 'All';
function saveState() {
  try { localStorage.setItem(key, JSON.stringify({cart, category})); }
  catch { if ($('restore')) $('restore').textContent = 'Browser storage is unavailable.'; }
}
function money(value) { return '$' + value.toFixed(2); }
function total() { return cart.reduce((sum, item) => sum + products.find(p => p.id === item.id).price * item.qty, 0); }
function changeQuantity(id, amount) {
  const item = cart.find(item => item.id === id);
  if (item) item.qty = Math.min(99, item.qty + amount);
  else if (amount > 0) cart.push({id, qty: 1});
  cart = cart.filter(item => item.qty > 0);
  if ($('restore')) $('restore').textContent = '';
  saveState(); renderCart();
}
function button(text, label, action) {
  const b = document.createElement('button'); b.type = 'button';
  b.textContent = text; b.setAttribute('aria-label', label);
  b.addEventListener('click', action); return b;
}
function renderChoices() {
  $('choices').replaceChildren();
  products.filter(p => category === 'All' || p.category === category).forEach(p => {
    const card = document.createElement('article');
    const h = document.createElement('h3'); h.textContent = p.name;
    const price = document.createElement('p'); price.textContent = money(p.price);
    card.append(h, price, button('Add', 'Add ' + p.name, () => changeQuantity(p.id, 1)));
    $('choices').append(card);
  });
}
function renderCart() {
  $('cart').replaceChildren();
  cart.forEach(item => {
    const p = products.find(p => p.id === item.id);
    const row = document.createElement('div'); row.className = 'cart-row';
    const label = document.createElement('span'); label.textContent = `${p.name} × ${item.qty} — ${money(p.price * item.qty)}`;
    row.append(label, button('−', 'Decrease ' + p.name, () => changeQuantity(p.id, -1)), button('+', 'Increase ' + p.name, () => changeQuantity(p.id, 1)), button('Remove', 'Remove ' + p.name, () => changeQuantity(p.id, -item.qty)));
    $('cart').append(row);
  });
  const summary = document.createElement('p'); summary.textContent = cart.length ? 'Estimated total: ' + money(total()) : 'Your list is empty.';
  $('cart').append(summary);
}
function initPlanner() {
  $('category').value = category;
  $('category').addEventListener('change', () => { category = $('category').value; saveState(); renderChoices(); });
  renderChoices(); renderCart();
  if (saved.cart?.length || saved.category) $('restore').textContent = 'Saved list and category restored from this browser.';
}
function showError(id, message) {
  const field = $(id); let error = $(id + '-error');
  if (!error) { error = document.createElement('span'); error.id = id + '-error'; error.className = 'field-error'; field.after(error); }
  error.textContent = message;
  field.setAttribute('aria-describedby', error.id);
  field.setAttribute('aria-invalid', String(Boolean(message)));
}
function validateForm() {
  const errors = {
    name: $('name').value.trim().length < 2 ? 'Enter your name (at least 2 characters).' : '',
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('email').value.trim()) ? 'Enter a valid email address.' : '',
    request: !$('request').value ? 'Choose a request type.' : '',
    pickup: $('request').value === 'preorder' && (!$('pickup').value || $('pickup').value < localDate()) ? 'Choose today or a future pickup date.' : '',
    details: $('details').value.trim().length < 5 ? 'Enter at least 5 characters about your request.' : ''
  };
  Object.entries(errors).forEach(([id, message]) => showError(id, message));
  const first = Object.keys(errors).find(id => errors[id]);
  if (first) $(first).focus();
  return !first;
}
function localDate() {
  const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function initForm() {
  const form = $('request-form'); form.noValidate = true;
  if (cart.length) {
    $('request').value = 'preorder';
    $('details').value = cart.map(item => `${products.find(p => p.id === item.id).name} x ${item.qty}`).join('\n');
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    $('form-status').textContent = validateForm() ? 'Request checked successfully. This is a demo; no order was sent.' : 'Please correct the marked fields.';
  });
}
if ($('planner')) initPlanner();
if ($('request-form')) initForm();
