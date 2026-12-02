// Pair each Shrine symbol with the same four terrain symbols used by the board.
const terrainSamples = document.querySelectorAll('#terrain-faces figure');
for (const row of document.querySelectorAll('.key-faces[data-effect]')) {
  for (const terrain of terrainSamples) {
    const figure = terrain.cloneNode(true);
    const face = figure.querySelector('.key-face');
    const terrainKey = face.dataset.icon;
    face.removeAttribute('data-icon');
    face.classList.add('key-temple', 'key-tagged');
    face.innerHTML = icon(row.dataset.effect) +
      '<span class="key-badge ' + terrainKey + '">' + icon(terrainKey) + '</span>';
    row.append(figure);
  }
}
