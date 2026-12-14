/* Shared layout, navigation and contact form. Edit the two constants below. */
const SITE_NAME = 'Free AI Tools';
const CONTACT_EMAIL = 'hello@example.com'; // replace with your real email
const NAV = [['index', 'Home'], ['tools', 'Tools'], ['about', 'About'], ['contact', 'Contact']];

function mountLayout() {
  const page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
  const spark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>';
  document.getElementById('site-header').outerHTML = `<header class="hdr"><div class="wrap">
    <a class="logo" href="index.html"><b>${spark}</b>${SITE_NAME}</a>
    <button class="menu" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav class="nav" id="nav">${NAV.map(([p, l]) => `<a href="${p}.html"${p === page ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav></div></header>`;
  document.getElementById('site-footer').outerHTML = `<footer class="ftr"><div class="wrap">
    <span>© ${new Date().getFullYear()} ${SITE_NAME}</span>
    <nav><a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms</a><a href="contact.html">Contact</a></nav></div></footer>`;
  const menu = document.querySelector('.menu'), nav = document.getElementById('nav');
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
  document.querySelectorAll('[data-site]').forEach(el => { el.textContent = SITE_NAME; });
  document.querySelectorAll('[data-email]').forEach(el => { el.textContent = CONTACT_EMAIL; el.href = 'mailto:' + CONTACT_EMAIL; });
}

function initContact() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const msg = document.getElementById('contact-msg');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const { name, email, message } = form.elements;
    if (![name, email, message].every(f => f.value.trim()) || !email.validity.valid) {
      msg.textContent = 'Please fill in your name, a valid email and a message.'; msg.hidden = false; return;
    }
    msg.hidden = true;
    const body = `${message.value.trim()}\n\nFrom: ${name.value.trim()} (${email.value.trim()})`;
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Message from ' + SITE_NAME)}&body=${encodeURIComponent(body)}`;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  mountLayout(); initContact();
  const cards = document.getElementById('tool-cards');
  if (cards) renderCards(cards);
  if (document.getElementById('tool-panel')) initDashboard();
});
