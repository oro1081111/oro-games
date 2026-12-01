// Terrain and temple illustrations share a 32-unit grid across the map and hand.
const marks = {
  t0: '<path fill="#b68244" stroke="none" d="M2 24 7 20 7 16 13 13 13 9 21 6 26 8 26 13 30 16 30 23 19 29Z"/><path d="m3 23 15 4 11-6M7 18l11 3 9-5M11 14l8 2 7-4M15 10l5 1 4-2" stroke="#593e20"/><path d="m4 21 14 4 10-5M8 16l10 3 8-4M14 12l5 2 5-2" stroke="#fff0be" stroke-width="1.5"/>',
  t1: '<path fill="#668054" stroke="none" d="M2 25q7-6 14-3t14-3v6q-12 5-28 2Z"/><path d="M15 25q-2-11-8-15 8 2 10 11Q17 10 23 5q-3 8-3 16 3-5 8-7M10 24q-3-6-7-7m19 9 5-6" stroke="#354e35"/><path d="M10 10q3 2 5 6m6-5-2 7" stroke="#e1ebbd" stroke-width="1.5"/>',
  t2: '<path d="m2 23 7-12 7-3 7 8 3-1 5 9-10 3-10-1Z" fill="#979689" stroke="#53574f"/><path d="m9 11 5 7 2-10 7 8-4 8m-5-6-3 8m12-10 3 8" stroke="#62665d"/><path d="m4 21 5-8 3 4m5-6 4 5" stroke="#efefe2" stroke-width="1.8"/>',
  t3: '<path fill="#62999c" stroke="none" d="M2 13q6 4 12-1t16-2v13q-7-3-14 1T2 25Z"/><path d="M2 13q5 3 11-1t16-2M3 20q5 3 12-1t14-2M5 26q5 2 12-1t11-2" stroke="#335f64"/><path d="M4 16q4 2 9-1m5-2q6-2 9-1" stroke="#ddf2e7" stroke-width="1.7"/>',
  e0: '<path d="m3 25 9-15 4 7 5-12 9 20Z" fill="#b89151"/><path d="m8 17 4-7 4 7m2-5 3-7 4 9-4-2Z" fill="#fff2cc"/><path d="M3 27h26"/>',
  e1: '<path fill="#ccaa6a" d="m3 13 8-5 8 5-8 5Zm10 6 8-5 8 5-8 5Z"/><path d="m3 13 8 5v5l-8-5Zm18 11v4l8-5v-4m-18-1 8-5v3" fill="#a48753"/>',
  e2: '<g fill="#c6a468"><path d="m3 12 5-5 5 2v6l-6 2Zm15-5 5-3 5 4-2 5-7 1Zm-4 14 6-3 6 4-3 6-7-1Z"/></g>',
  e3: '<path d="m7 26 13-15m-3-4 4-3 8 7-5 5Z" fill="#c29a59"/><path d="m5 20 9 7m-9 0 4-6"/>',
  e4: '<path d="M6 27h21l-2-4H8Zm5-5 1-9h9l1 9Z" fill="#b49460"/><path d="M12 12V6l4-2 5 2v6Zm4-5v3"/>',
  statue: '<path d="M5 27h22l-2-4H7Zm5-5 2-8h8l2 8ZM12 13V6l4-2 5 2v7Z" fill="currentColor" stroke="none"/>',
  priest: '<path d="m16 2 5 6-5 4-5-4Zm-4 11h8l6 14H6Z" fill="currentColor" stroke="none"/><path d="M15 14v9" stroke="var(--mark-cut,#f9f4df)"/>',
  worker: '<path d="m5 25 14-15 4 3L9 28Zm9-19 5-3 10 8-4 6Z" fill="currentColor" stroke="none"/>',
  pillar: '<path d="M7 5h18v4H7Zm3 5h12v13H10Zm-3 14h18v4H7Z" fill="currentColor" stroke="none"/><path d="M14 12v9m4-9v9" stroke="var(--mark-cut,#faf5df)" stroke-width="1.5"/>',
  city: '<path d="M2 26h28M4 22h5v-5h5v-5h5v10h8m-20 4v-4m6 4v-5m6 5v-4m1-13 4-6 6 9" stroke-width="2.1"/><circle cx="8" cy="8" r="3" fill="currentColor" stroke="none"/>',
  center: '<path d="M3 11V5h7m12 0h7v6m0 10v6h-7m-12 0H3v-6"/><circle cx="16" cy="16" r="3"/>',
  close: '<path d="m8 8 16 16M24 8 8 24"/>',
  book: '<path d="M3 6q8-2 13 3 5-5 13-3v19q-8-2-13 2-5-4-13-2Zm13 3v18"/>',
  new: '<path d="M16 6v20M6 16h20"/>',
  legend: '<path d="m3 8 8-3 10 3 8-3v19l-8 3-10-3-8 3Zm8-3v19m10-16v19"/>',
  players: '<circle cx="13" cy="10" r="4"/><path d="M4 26v-3a9 9 0 0 1 18 0v3m-1-20a4 4 0 0 1 1 8m2 4q5 1 5 8"/>',
  rotate: '<path d="M26 14a10 10 0 1 0-3 10m3-20v10H16"/>',
  log: '<path d="M7 6h18v21H7Zm4 5h10m-10 5h10m-10 5h7"/>'
};
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" class="atlas" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>'+
  Object.entries(marks).map(([key,art])=>'<symbol id="mark-'+key+'" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+art+'</g></symbol>').join('')+'</defs></svg>');
function icon(key) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 32 32"><use href="#mark-'+key+'"></use></svg>';
}
document.querySelectorAll('[data-icon]').forEach(node=>node.innerHTML=icon(node.dataset.icon));
