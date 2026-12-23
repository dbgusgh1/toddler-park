/* 버튼 그림 — 이모지 대신 써서 어느 기기에서나 똑같이 보여요 */
const ICONS = {
  full: '<path d="M10 24V10h14M40 10h14v14M54 40v14H40M24 54H10V40" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
  home: '<path d="M8 30 32 9l24 21" fill="none" stroke="#E8573E" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 29v24a4 4 0 0 0 4 4h26a4 4 0 0 0 4-4V29L32 14Z" fill="#FFE2B8"/><rect x="26" y="37" width="12" height="20" rx="4" fill="#B5763A"/>',
  sound: '<path d="M9 25h11l15-12v38L20 39H9a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3Z" fill="currentColor"/><path d="M43 24q7 8 0 16M50 17q13 15 0 30" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  gear: '<g fill="#8A7B6E"><circle cx="32" cy="32" r="17"/><g id="t"><rect x="27" y="6" width="10" height="52" rx="4"/><rect x="27" y="6" width="10" height="52" rx="4" transform="rotate(60 32 32)"/><rect x="27" y="6" width="10" height="52" rx="4" transform="rotate(120 32 32)"/></g></g><circle cx="32" cy="32" r="8" fill="#fff"/>',
  park: '<path d="M32 32 18 60h28Z" fill="#7CC0FF"/><circle cx="32" cy="28" r="20" fill="none" stroke="#FF6A3D" stroke-width="5"/><path d="M32 8v40M12 28h40M18 14l28 28M46 14 18 42" stroke="#FFB08A" stroke-width="3"/><g fill="#FFC81F"><circle cx="32" cy="8" r="5"/><circle cx="52" cy="28" r="5"/><circle cx="12" cy="28" r="5"/><circle cx="32" cy="48" r="5"/></g><circle cx="32" cy="28" r="5" fill="#FF6A3D"/>',
  again: '<path d="M50 24A20 20 0 1 0 52 36" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><path d="M54 9v18H36Z" fill="currentColor"/>',
  candle: '<rect x="25" y="26" width="14" height="34" rx="4" fill="#fff"/><path d="M25 36l14-7v8l-14 7ZM25 50l14-7v8l-14 7Z" fill="#7CC0FF"/><path d="M32 4q11 13 0 20-11-7 0-20Z" fill="#FFD21F"/>',
  wind: '<path d="M6 24h34a8 8 0 1 0-8-9M6 36h44a8 8 0 1 1-8 10M6 48h20" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
  dish: '<circle cx="32" cy="32" r="24" fill="#E6F1FA"/><circle cx="32" cy="32" r="15" fill="#fff"/>',
  heart: '<path d="M32 56C6 38 6 12 22 12q8 0 10 9 2-9 10-9c16 0 16 26-10 44Z" fill="#FF5A7A"/>',
  cloud: '<g fill="#fff"><circle cx="20" cy="38" r="13"/><circle cx="34" cy="28" r="16"/><circle cx="48" cy="39" r="12"/><rect x="18" y="38" width="32" height="13" rx="6"/></g>',
  snow: '<g stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M32 8v48M11 20l42 24M53 20 11 44"/></g>',
  turn: '<path d="M10 34q22 20 44 0" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M56 22v18H40ZM8 22v18h16Z" fill="currentColor"/>',
  bubble: '<circle cx="32" cy="32" r="24" fill="#CFF0FF" fill-opacity=".75" stroke="#8FD6F5" stroke-width="3"/><path d="M17 27q3-10 13-11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  soap: '<rect x="8" y="22" width="48" height="28" rx="13" fill="#FF9EC0"/><rect x="15" y="28" width="34" height="14" rx="7" fill="#FFC6DA"/><circle cx="50" cy="16" r="7" fill="#CFF0FF"/><circle cx="37" cy="11" r="5" fill="#CFF0FF"/>',
  shower: '<path d="M10 58V20q0-12 13-12t13 12" fill="none" stroke="#8CA2B5" stroke-width="7" stroke-linecap="round"/><path d="M22 30q0-12 14-12t14 12Z" fill="#6FA8D6"/><path d="M27 38v6M36 38v9M45 38v6M31 50v5M41 52v5" stroke="#4FB6F0" stroke-width="4" stroke-linecap="round"/>',
  towel: '<rect x="10" y="10" width="44" height="44" rx="8" fill="#FFD66B"/><path d="M10 22h44M10 42h44" stroke="#fff" stroke-width="6"/><path d="M14 54v5M23 54v5M32 54v5M41 54v5M50 54v5" stroke="#FFD66B" stroke-width="4" stroke-linecap="round"/>',
  check: '<path d="M12 34 26 48 53 17" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
};
const ic = (k, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 64 64" aria-hidden="true">${ICONS[k].replace(' id="t"', '')}</svg>`;
document.querySelectorAll('[data-ic]').forEach(e => { e.outerHTML = ic(e.dataset.ic); });
