/* =========================================================================
   EDITKARO.IN — work.html logic
   Timeline category filter + live search + sort + shortlist (favorites)
   + deep-linking via ?cat= and ?q= query params + lightbox.
   ========================================================================= */

(() => {
  const { CATEGORIES, PROJECTS, catLabel, parseDur } = window.EK;

  const grid = document.getElementById('grid');
  const timeline = document.getElementById('timeline');
  const playhead = document.getElementById('playhead');
  const searchInput = document.getElementById('searchInput');
  const sortSelect = document.getElementById('sortSelect');
  const shortlistToggle = document.getElementById('shortlistToggle');
  const resultCount = document.getElementById('resultCount');
  const emptyState = document.getElementById('emptyState');
  const clearFilters = document.getElementById('clearFilters');

  const params = new URLSearchParams(location.search);
  let state = {
    cat: params.get('cat') || 'all',
    q: params.get('q') || '',
    sort: 'newest',
    shortlistOnly: false,
  };

  if (searchInput) searchInput.value = state.q;

  function syncUrl(){
    const p = new URLSearchParams();
    if (state.cat !== 'all') p.set('cat', state.cat);
    if (state.q) p.set('q', state.q);
    const qs = p.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  }

  /* ---------- timeline ---------- */
  function renderTimeline(){
    timeline.innerHTML = CATEGORIES.map(c => `
      <button class="clip ${c.id === state.cat ? 'active' : ''}" data-cat="${c.id}" role="tab" aria-selected="${c.id === state.cat}">
        ${c.label}
        <span class="dur">${c.dur}</span>
      </button>
    `).join('');

    timeline.querySelectorAll('.clip').forEach(btn => {
      btn.addEventListener('click', () => {
        state.cat = btn.dataset.cat;
        renderTimeline();
        renderGrid();
        syncUrl();
      });
    });

    requestAnimationFrame(() => {
      const activeBtn = timeline.querySelector('.clip.active');
      if (activeBtn) movePlayhead(activeBtn);
    });
  }

  function movePlayhead(btn){
    playhead.style.left = btn.offsetLeft + 'px';
    playhead.style.width = btn.offsetWidth + 'px';
  }

  /* ---------- filtering / sorting pipeline ---------- */
  function getFiltered(){
    let list = PROJECTS.slice();

    if (state.cat !== 'all') list = list.filter(p => p.cat === state.cat);

    if (state.q.trim()){
      const q = state.q.trim().toLowerCase();
      list = list.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        catLabel(p.cat).toLowerCase().includes(q)
      );
    }

    if (state.shortlistOnly){
      const favs = window.EK.favorites.get();
      list = list.filter(p => favs.includes(p.id));
    }

    switch(state.sort){
      case 'newest':
        list.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'oldest':
        list.sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'shortest':
        list.sort((a,b) => parseDur(a.dur) - parseDur(b.dur));
        break;
      case 'longest':
        list.sort((a,b) => parseDur(b.dur) - parseDur(a.dur));
        break;
      case 'az':
        list.sort((a,b) => a.title.localeCompare(b.title));
        break;
    }

    return list;
  }

  /* ---------- grid render ---------- */
  function renderGrid(){
    const filtered = getFiltered();
    const favs = window.EK.favorites.get();

    resultCount.textContent = `Showing ${filtered.length} of ${PROJECTS.length} clip${PROJECTS.length === 1 ? '' : 's'}`;
    emptyState.hidden = filtered.length !== 0;
    grid.hidden = filtered.length === 0;

    grid.innerHTML = filtered.map((p, i) => `
      <article class="card" data-id="${p.id}" style="animation-delay:${Math.min(i,10) * 35}ms">
        <div class="thumb ${p.aspect === '9x16' ? 'aspect-9x16' : ''}">
          <div class="thumb-art ${p.art}"></div>
          <span class="thumb-icon" style="position:absolute;top:10px;left:10px;">${p.aspect === '9x16' ? 'VERTICAL' : 'WIDESCREEN'}</span>
          <button class="thumb-fav ${favs.includes(p.id) ? 'is-active' : ''}" data-id="${p.id}" aria-label="Save to shortlist" aria-pressed="${favs.includes(p.id)}">${favs.includes(p.id) ? '♥' : '♡'}</button>
          <span class="thumb-duration">${p.dur}</span>
          <div class="thumb-play"><span>▶</span></div>
        </div>
        <div class="card-body">
          <span class="card-cat">${catLabel(p.cat)}</span>
          <h3 class="card-title">${p.title}</h3>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('.card').forEach(card => {
      const id = Number(card.dataset.id);
      card.addEventListener('click', (e) => {
        if (e.target.closest('.thumb-fav')) return;
        const project = PROJECTS.find(p => p.id === id);
        window.EK.lightbox.open(project);
      });
    });

    grid.querySelectorAll('.thumb-fav').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = Number(btn.dataset.id);
        const nowFav = window.EK.favorites.toggle(id);
        btn.classList.toggle('is-active', nowFav);
        btn.setAttribute('aria-pressed', String(nowFav));
        btn.textContent = nowFav ? '♥' : '♡';
        window.EK.toast(nowFav ? 'Added to shortlist' : 'Removed from shortlist');
        if (state.shortlistOnly) renderGrid();
        updateShortlistCount();
      });
    });
  }

  function updateShortlistCount(){
    const n = window.EK.favorites.get().length;
    if (shortlistToggle){
      shortlistToggle.querySelector('.count').textContent = n;
      shortlistToggle.disabled = n === 0 && !state.shortlistOnly;
    }
  }

  /* ---------- controls ---------- */
  let searchDebounce;
  if (searchInput){
    searchInput.addEventListener('input', () => {
      clearTimeout(searchDebounce);
      searchDebounce = setTimeout(() => {
        state.q = searchInput.value;
        renderGrid();
        syncUrl();
      }, 180);
    });
  }

  if (sortSelect){
    sortSelect.addEventListener('change', () => {
      state.sort = sortSelect.value;
      renderGrid();
    });
  }

  if (shortlistToggle){
    shortlistToggle.addEventListener('click', () => {
      state.shortlistOnly = !state.shortlistOnly;
      shortlistToggle.classList.toggle('is-active', state.shortlistOnly);
      shortlistToggle.setAttribute('aria-pressed', String(state.shortlistOnly));
      renderGrid();
    });
  }

  if (clearFilters){
    clearFilters.addEventListener('click', () => {
      state = { cat:'all', q:'', sort:'newest', shortlistOnly:false };
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'newest';
      if (shortlistToggle){
        shortlistToggle.classList.remove('is-active');
        shortlistToggle.setAttribute('aria-pressed', 'false');
      }
      renderTimeline();
      renderGrid();
      syncUrl();
    });
  }

  document.addEventListener('ek:favorites-changed', () => {
    renderGrid();
    updateShortlistCount();
  });

  window.addEventListener('resize', () => {
    const activeBtn = timeline.querySelector('.clip.active');
    if (activeBtn) movePlayhead(activeBtn);
  });

  /* ---------- init ---------- */
  window.EK.lightbox.init();
  renderTimeline();
  renderGrid();
  updateShortlistCount();
})();
