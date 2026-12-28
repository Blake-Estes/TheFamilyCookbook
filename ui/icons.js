// Simple line icons, drawn for this app.
const svg = (body) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const ICONS = {
  book: svg('<path d="M12 6.5C10 5 7 4.6 3.5 5v13c3.500-.4 6.500 0 8.500 1.500 2-1.500 5-1.900 8.500-1.500V5C17 4.600 14 5 12 6.500zM12 6.500v13"/>'),
  plus: svg('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'),
  person: svg('<circle cx="12" cy="8" r="4"/><path d="M4.500 20c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/>'),
  search: svg('<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>'),
  back: svg('<path d="M14.500 5.500L8 12l6.500 6.500"/>'),
  down: svg('<path d="M5.5 9l6.5 6.5L18.5 9"/>'),
  bowl: svg('<path d="M3.500 11.500h17a8.500 8.500 0 0 1-17 0zM8 20h8M9 8c-1-1.300 1-2.200 0-3.500M13.500 8c-1-1.300 1-2.200 0-3.500"/>'),
};

// One icon for each category. A category added to the Sheet later gets the fork and knife until it has its own.
const thin = (body) => svg(body).replace('stroke-width="1.8"', 'stroke-width="1.3"');
const CATEGORY_ICONS = {
  appetizers: thin('<path d="M12 2v3M12 11v1.500M12 17.500V22"/><circle cx="12" cy="8" r="3"/><circle cx="12" cy="8" r=".7"/><rect x="8" y="12.500" width="8" height="5" rx="1"/>'),
  soups: thin('<path d="M3 11.500h18a9 8.500 0 0 1-5.500 8h-7a9 8.500 0 0 1-5.500-8zM9 8.500c-1.200-1.500 1.200-2.500 0-4.500M12.500 8.500c-1.200-1.500 1.200-2.500 0-4.500M16 8.500c-1.200-1.500 1.200-2.500 0-4.500"/>'),
  mains: thin('<path d="M2.500 17.500h19M4 17.500a8 8 0 0 1 16 0M6 20.500h12M7.500 15a4.800 4.800 0 0 1 3-3"/><circle cx="12" cy="8" r="1.400"/>'),
  sides: thin('<path d="M5.500 18.500C3.500 10 9 4 20 4c0 11-6 16.500-14.500 14.500zM3.500 20.500L14 10M9.500 14.500V10M9.500 14.500H14"/>'),
  breads: thin('<path d="M5.500 19.500v-7.600C2 10.500 2.800 5 7 5h10c4.200 0 5 5.500 1.500 6.900v7.600zM9 9l1.500 2M12.500 9l1.500 2"/>'),
  desserts: thin('<path d="M6 13h12l-1.600 7.500H7.600zM10 13l.6 7.500M14 13l-.6 7.500M6 13a2.900 2.900 0 0 1 .6-5.600 5.600 5.600 0 0 1 10.800 0A2.900 2.900 0 0 1 18 13"/><circle cx="12" cy="2.600" r="1.100"/>'),
  drinks: thin('<path d="M6 7.500h12l-1.500 13.500h-9zM6.600 12.500h10.800M12.300 12.500L14 2.500h3"/>'),
  holiday: thin('<path d="M3.500 8.500h17v4h-17zM5 12.500v8h14v-8M12 8.500v12M12 8.500C8.500 8.500 6.500 7.300 7 5.200S11 3.500 12 8.500c1-5 4.500-5.400 5-3.300S15.500 8.500 12 8.500z"/>'),
};
const OTHER = thin('<path d="M8 3v18M5 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.500 1.500-3.500 4.500-3.500 8.500 0 1.500 1 2 3.500 2"/>');
/** Icons for panel title bars. */
export const PANEL_ICONS = {
  history: thin('<path d="M4.500 8.500a8.500 8.500 0 1 1-1 4M4 4v4.500h4.500M12 7.500V12l3 2"/>'),
  categories: thin('<path d="M3.500 4h8l9 9-7.500 7.500-9.500-9.500z"/><circle cx="8" cy="8.500" r="1.300"/>'),
  ingredients: thin('<path d="M8.500 3.500h7v3h-7zM9 6.500c0 1.500-2.500 2-2.500 4v8.500a1.500 1.500 0 0 0 1.500 1.500h8a1.500 1.500 0 0 0 1.500-1.500v-8.500c0-2-2.500-2.500-2.500-4M6.500 12h11M6.500 17h11"/>'),
  instructions: thin('<path d="M10 6h10M10 12h10M10 18h10M4 5l1.500-1v4.500M4 11h2.500L4 14h2.500M4 16.500h2.500L5 18c2 0 2 2.500-1 2.300"/>'),
  notes: thin('<path d="M4.500 4.500h15v10l-5 5h-10zM19.500 14.500h-5v5M8 9h8M8 12.500h5"/>'),
  details: thin('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.300v.4"/>'),
  draft: thin('<path d="M6 3.500h8l4 4v13H6zM14 3.500v4h4M9 12h6M9 15.500h6"/>'),
  website: thin('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5.500 5 12.500 0 18M12 3c-5 5.500-5 12.500 0 18"/>'),
  type: thin('<path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19zM14 6.500l3.500 3.500"/>'),
  photo: thin('<path d="M3.500 8h4L9 5.500h6L16.500 8h4v11.500h-17z"/><circle cx="12" cy="13.500" r="3.500"/>'),
  person: thin('<circle cx="12" cy="8" r="4"/><path d="M4.500 20c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/>'),
  textSize: thin('<path d="M3 18.500l5-13 5 13M4.900 14h6.200M20.500 12.500v6"/><circle cx="17.500" cy="15.500" r="3"/>'),
  appearance: thin('<circle cx="12" cy="12" r="8.500"/><path fill="currentColor" d="M12 3.500a8.500 8.500 0 0 1 0 17z"/>'),
  deleted: thin('<path d="M5 7h14M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10.500 10.500v6M13.500 10.500v6"/>'),
};
export const categoryIcon = (name = '') => CATEGORY_ICONS[name.toLowerCase()] || OTHER;
