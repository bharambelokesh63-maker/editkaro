/* =========================================================================
   EDITKARO.IN — shared lightbox / simulated player
   ========================================================================= */

window.EK = window.EK || {};

(() => {
  let lightbox, lbArt, lbCat, lbTitle, lbDesc, lbAspect, lbProgress, lbTime, lbPlay, lbFav;
  let playTimer = null;
  let currentProject = null;

  function ensureMounted(){
    if (document.getElementById('lightbox')) return;
    const div = document.createElement('div');
    div.innerHTML = `
      <div class="lightbox" id="lightbox" aria-hidden="true">
        <div class="lightbox-inner" role="dialog" aria-modal="true" aria-labelledby="lbTitle">
          <button class="lightbox-close" id="lightboxClose" aria-label="Close preview">✕</button>
          <div class="player">
            <div class="player-art" id="lbArt"></div>
            <div class="player-chrome">
              <div class="player-progress"><i id="lbProgress"></i></div>
              <div class="player-row">
                <button class="player-play" id="lbPlay" aria-label="Toggle play">▶</button>
                <span class="player-time" id="lbTime">00:00 / 00:00</span>
                <span class="player-badge" id="lbAspect">16:9</span>
              </div>
            </div>
          </div>
          <div class="lightbox-meta">
            <div class="lightbox-meta-top">
              <div>
                <span class="lightbox-cat" id="lbCat">Category</span>
                <h3 id="lbTitle">Title</h3>
              </div>
              <button class="fav-btn" id="lbFav" aria-pressed="false" aria-label="Save to shortlist">♡ Save</button>
            </div>
            <p id="lbDesc">Description</p>
          </div>
        </div>
      </div>`;
    document.body.appendChild(div.firstElementChild);
  }

  function bind(){
    lightbox = document.getElementById('lightbox');
    lbArt = document.getElementById('lbArt');
    lbCat = document.getElementById('lbCat');
    lbTitle = document.getElementById('lbTitle');
    lbDesc = document.getElementById('lbDesc');
    lbAspect = document.getElementById('lbAspect');
    lbProgress = document.getElementById('lbProgress');
    lbTime = document.getElementById('lbTime');
    lbPlay = document.getElementById('lbPlay');
    lbFav = document.getElementById('lbFav');

    document.getElementById('lightboxClose').addEventListener('click', close);
    lightbox.addEventListener('click', e => { if (e.target === lightbox) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    lbPlay.addEventListener('click', togglePlay);
    lbFav.addEventListener('click', () => {
      if (!currentProject) return;
      const nowFav = window.EK.favorites.toggle(currentProject.id);
      renderFavState(nowFav);
      window.EK.toast(nowFav ? 'Added to shortlist' : 'Removed from shortlist');
      document.dispatchEvent(new CustomEvent('ek:favorites-changed'));
    });
  }

  function renderFavState(isFav){
    lbFav.setAttribute('aria-pressed', String(isFav));
    lbFav.textContent = isFav ? '♥ Saved' : '♡ Save';
    lbFav.classList.toggle('is-active', isFav);
  }

  function open(project){
    currentProject = project;
    const catLabel = window.EK.catLabel(project.cat);
    lbArt.className = 'player-art thumb-art ' + project.art;
    lbCat.textContent = catLabel;
    lbTitle.textContent = project.title;
    lbDesc.textContent = project.desc;
    lbAspect.textContent = project.aspect === '9x16' ? '9:16' : '16:9';
    renderFavState(window.EK.favorites.isFavorite(project.id));

    const total = window.EK.parseDur(project.dur);
    let current = 0;
    lbProgress.style.width = '0%';
    lbTime.textContent = `00:00 / ${window.EK.fmtTime(total)}`;
    lbPlay.textContent = '⏸';

    clearInterval(playTimer);
    playTimer = setInterval(() => {
      current += 1;
      if (current > total) current = 0;
      lbProgress.style.width = (current / total * 100) + '%';
      lbTime.textContent = `${window.EK.fmtTime(current)} / ${window.EK.fmtTime(total)}`;
    }, 400);

    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function togglePlay(){
    if (playTimer){
      clearInterval(playTimer);
      playTimer = null;
      lbPlay.textContent = '▶';
    } else if (currentProject) {
      lbPlay.textContent = '⏸';
      const total = window.EK.parseDur(currentProject.dur);
      let current = Math.round(parseFloat(lbProgress.style.width) / 100 * total) || 0;
      playTimer = setInterval(() => {
        current += 1;
        if (current > total) current = 0;
        lbProgress.style.width = (current / total * 100) + '%';
        lbTime.textContent = `${window.EK.fmtTime(current)} / ${window.EK.fmtTime(total)}`;
      }, 400);
    }
  }

  function close(){
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    clearInterval(playTimer);
    playTimer = null;
  }

  window.EK.lightbox = {
    init(){ ensureMounted(); bind(); },
    open,
  };
})();
