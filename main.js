'use strict';

// Content and links work without JavaScript; these are progressive enhancements.
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');
const mobile = window.matchMedia('(max-width: 650px)');
toggle.hidden = false;
function closeMenu() {
  nav.removeAttribute('data-open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.querySelector('span').textContent = '＋';
}
function syncMenu() {
  closeMenu();
  if (mobile.matches) nav.setAttribute('data-mobile', '');
  else nav.removeAttribute('data-mobile');
}
syncMenu();
mobile.addEventListener('change', syncMenu);
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  nav.toggleAttribute('data-open', open);
  toggle.querySelector('span').textContent = open ? '−' : '＋';
});
nav.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.hasAttribute('data-open')) {
    closeMenu();
    toggle.focus();
  }
});

const dialog = document.querySelector('.figure-dialog');
const dialogImage = dialog.querySelector('img');
const caption = document.querySelector('#figure-caption');
let figureTrigger;
document.querySelectorAll('[data-figure]').forEach(link => {
  link.addEventListener('click', event => {
    if (typeof dialog.showModal !== 'function' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    figureTrigger = link;
    dialogImage.src = link.getAttribute('href');
    dialogImage.alt = link.querySelector('img').alt;
    caption.textContent = link.dataset.caption;
    dialog.showModal();
  });
});
dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
});
dialog.addEventListener('close', () => figureTrigger?.focus());

if ('IntersectionObserver' in window) {
  const links = [...nav.querySelectorAll('a')];
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      links.forEach(link => {
        if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
  }, { rootMargin: '-15% 0px -65% 0px' });
  links.forEach(link => observer.observe(document.querySelector(link.hash)));
}
