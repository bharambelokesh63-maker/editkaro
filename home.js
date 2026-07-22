/* =========================================================================
   EDITKARO.IN — index.html logic
   ========================================================================= */

(() => {
  const { CATEGORIES, PROJECTS, catLabel } = window.EK;

  /* ---------- featured work (4 most recent) ---------- */
  const featuredGrid = document.getElementById('featuredGrid');
  if (featuredGrid){
    const featured = PROJECTS.slice()
      .sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 4);

    featuredGrid.innerHTML = featured.map(p => `
      <article class="card" data-id="${p.id}">
        <div class="thumb ${p.aspect === '9x16' ? 'aspect-9x16' : ''}">
          <div class="thumb-art ${p.art}"></div>
          <span class="thumb-icon" style="position:absolute;top:10px;left:10px;">${p.aspect === '9x16' ? 'VERTICAL' : 'WIDESCREEN'}</span>
          <span class="thumb-duration">${p.dur}</span>
          <div class="thumb-play"><span>▶</span></div>
        </div>
        <div class="card-body">
          <span class="card-cat">${catLabel(p.cat)}</span>
          <h3 class="card-title">${p.title}</h3>
        </div>
      </article>
    `).join('');

    window.EK.lightbox.init();
    featuredGrid.querySelectorAll('.card').forEach(card => {
      card.addEventListener('click', () => {
        const project = PROJECTS.find(p => p.id === Number(card.dataset.id));
        window.EK.lightbox.open(project);
      });
    });
  }

  /* ---------- category tiles ---------- */
  const catGrid = document.getElementById('categoryGrid');
  if (catGrid){
    const real = CATEGORIES.filter(c => c.id !== 'all');
    catGrid.innerHTML = real.map(c => {
      const count = PROJECTS.filter(p => p.cat === c.id).length;
      return `
        <a class="cat-tile" href="work.html?cat=${c.id}">
          <span class="cat-tile-count">${String(count).padStart(2,'0')}</span>
          <span class="cat-tile-label">${c.label}</span>
          <span class="cat-tile-arrow">→</span>
        </a>`;
    }).join('');
  }

  /* ---------- hero effects ---------- */
  window.EK.startClock('hudTime');
  window.EK.buildWaveform('waveform');
})();
