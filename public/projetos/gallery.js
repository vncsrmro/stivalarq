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
  });
}
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if(event.target === dialog) {const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();} });
dialog.addEventListener('close', () => trigger?.focus());

const filters = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('[data-project-group]')];
for (const filter of filters) {
  filter.addEventListener('click', () => {
    for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
    for (const card of cards) card.hidden = filter.dataset.filter !== 'all' && card.dataset.projectGroup !== filter.dataset.filter;
    const count = cards.filter(card => !card.hidden).length;
    document.getElementById('project-count').textContent = `${count} ${count === 1 ? 'projeto selecionado' : 'projetos selecionados'}`;
  });
}
