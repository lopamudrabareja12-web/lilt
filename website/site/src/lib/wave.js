// "Side up down" letter roll for every text button (Disojo rule). Rendered on the server.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const wave = (text) =>
  `<span class="wave-t">${esc(text)}</span><span class="wave" aria-hidden="true">${[...text]
    .map((c, i) => `<span class="ch" style="--i:${i}" data-c="${esc(c)}">${esc(c)}</span>`)
    .join('')}</span>`;
