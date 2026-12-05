const track = (name, props) => { try { window.himetrica?.track?.(name, props); } catch {} };

const dialog = document.querySelector('dialog');
let trigger;
for (const button of document.querySelectorAll('.zoom')) {
  button.addEventListener('click', () => {
    trigger = button;
    const source = button.querySelector('img');
    dialog.querySelector('img').src = source.src;
    dialog.querySelector('img').alt = source.alt;
    dialog.querySelector('p').textContent = source.alt;
    dialog.showModal();
    track('gallery_zoom', { alt: source.alt, path: location.pathname });
  });
}
if (dialog) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => trigger?.focus());
}

const filters = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('[data-project-group]')];
for (const filter of filters) {
  filter.addEventListener('click', () => {
    const group = filter.dataset.filter;
    for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
    for (const card of cards) card.hidden = group !== 'all' && card.dataset.projectGroup !== group && !(group === 'coleta' && card.dataset.collection === 'true');
    const count = cards.filter(card => !card.hidden).length;
    document.getElementById('project-count').textContent = `${count} ${count === 1 ? 'projeto selecionado' : 'projetos selecionados'}`;
    track('portfolio_filter', { filter: group, count, location: 'portfolio_page' });
  });
}

for (const a of document.querySelectorAll('header a, footer a, .crumb a, .case-jump a')) {
  a.addEventListener('click', () => track('nav_click', { target: a.getAttribute('href'), label: a.textContent.trim(), location: location.pathname }));
}
for (const a of document.querySelectorAll('.project-link')) {
  a.addEventListener('click', () => track('project_opened', { project_id: a.getAttribute('href'), location: location.pathname }));
}
for (const a of document.querySelectorAll('.cta a')) {
  a.addEventListener('click', () => track('cta_click', { target: a.getAttribute('href'), label: a.textContent.trim(), location: location.pathname }));
}
