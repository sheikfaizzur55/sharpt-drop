// Drawings for the string on Home: app logos on a tile, and things to carry. Fixed markup, nothing from the user.
window.SharptStringArt = (() => {
    'use strict';
    const app = (inner) => `<span class="tile"><svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg></span>`;
    const obj = (inner) => `<svg width="48" height="52" viewBox="0 0 48 52" aria-hidden="true">${inner}</svg>`;
    const cord = 'fill="none" stroke="var(--cord)" stroke-width="1.8" stroke-linecap="round"';
    const ART = {
      calendar: app('<rect x="3" y="4" width="18" height="17" rx="3" fill="#4285F4"/><path d="M3 9h18v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="#E8F0FE"/><path d="M8 2v4M16 2v4" stroke="#1A56B8" stroke-width="2" stroke-linecap="round"/><path d="M7.500 13h3v3h-3z" fill="#4285F4"/>'),
      gmail: app('<rect x="2" y="4" width="20" height="16" rx="2.5" fill="#EA4335"/><path d="m3 6.5 9 6.5 9-6.5" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
      figma: app('<path d="M8.7 2H12v6.7H8.7a3.3 3.3 0 0 1 0-6.7z" fill="#F24E1E"/><path d="M12 2h3.3a3.3 3.3 0 0 1 0 6.7H12z" fill="#FF7262"/><circle cx="15.3" cy="12" r="3.3" fill="#1ABCFE"/><path d="M8.7 8.7H12v6.6H8.7a3.3 3.3 0 0 1 0-6.6z" fill="#A259FF"/><path d="M8.7 15.3H12v3.3a3.3 3.3 0 1 1-3.3-3.3z" fill="#0ACF83"/>'),
      whatsapp: app('<path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.3A10 10 0 1 0 12 2z" fill="#25D366"/><path d="M8.5 7.5c-1 1-.6 3.2 1.7 5.5s4.6 2.9 5.7 1.8c.7-.7.5-1.2 0-1.5l-1.6-.9c-.5-.3-.8 0-1.2.5-1.3-.5-2.2-1.4-2.7-2.6.5-.4.7-.7.5-1.2l-.8-1.6c-.4-.6-1-.6-1.6 0z" fill="#FFF"/>'),
      github: app('<path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z" fill="#1C1C1C"/>'),
      youtube: app('<rect x="2" y="5" width="20" height="14" rx="4.2" fill="#F00"/><path d="m10 9 5.5 3-5.5 3z" fill="#FFF"/>'),
      shoes: obj(`<path d="M24 0 13 22M24 0l11 22" ${cord}/><path d="M4 21h9c1 6 5 8 9 10v7H3c-1.5-5 0-11 1-17zM27 21h9c1 6 5 8 9 10v7H26c-1.5-5 0-11 1-17z" fill="#D9A878" stroke="#85572E" stroke-width="1.3" stroke-linejoin="round"/><path d="M2 37h21v4H2zM25 37h21v4H25z" fill="#FFF1DC" stroke="#85572E" stroke-width="1.1"/><path d="m13 26 4-2.5M15.5 29l4-2.5M36 26l4-2.5M38.5 29l4-2.5" stroke="#FFF" stroke-width="1.7" stroke-linecap="round"/>`),
      keys: obj(`<path d="M24 0v6" ${cord}/><circle cx="24" cy="12" r="6" fill="none" stroke="#7E8AA0" stroke-width="2.2"/><path d="m20 17-9 21 4 2 1.5-3.5 3 1.3 1.3-3-3-1.3L24 19z" fill="#FFD65C" stroke="#9A730C" stroke-width="1.2" stroke-linejoin="round"/><path d="m25 18 7 24 4.5-1.3-1-3.7 3-.9-.9-3-3 .8L29 17z" fill="#C9D3E2" stroke="#66728A" stroke-width="1.2" stroke-linejoin="round"/>`),
      charger: obj(`<path d="M24 0v10" ${cord}/><rect x="12" y="10" width="24" height="24" rx="6" fill="#EDF1F7" stroke="#66728A" stroke-width="1.3"/><path d="m25 14-6 9h5l-1 7 6-9h-5z" fill="#FFD65C" stroke="#9A730C" stroke-width="1" stroke-linejoin="round"/><path d="M19 34v6M29 34v6" stroke="#66728A" stroke-width="3" stroke-linecap="round"/>`),
      lunch: obj(`<path d="M17 15V9c0-9 14-9 14 0v6" ${cord}/><rect x="8" y="14" width="32" height="25" rx="5" fill="#BAEDBD" stroke="#4F955A" stroke-width="1.3"/><path d="M8 23h32" stroke="#4F955A" stroke-width="1.3"/><rect x="20" y="20" width="8" height="6" rx="2" fill="#FFF" stroke="#4F955A" stroke-width="1.2"/>`),
      laptop: obj(`<path d="M24 0 12 11M24 0l12 11" ${cord}/><rect x="9" y="11" width="30" height="20" rx="3" fill="#8CC4FF" stroke="#3E7FBF" stroke-width="1.3"/><path d="M5 31h38l-2 6H7z" fill="#EDF1F7" stroke="#66728A" stroke-width="1.2" stroke-linejoin="round"/>`)
    };
    return ART;
})();
