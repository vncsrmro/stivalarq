// A click is interest in contacting the office, not a delivered lead.
for (const link of document.querySelectorAll('[data-contact]')) {
  link.addEventListener('click', () => {
    try { window.himetrica?.track?.('lta_contact_click', { channel: link.dataset.contact, location: location.pathname }); } catch { /* Analytics must not block contact. */ }
  });
}
