/* =========================================================================
   EDITKARO.IN — shared site behaviour (runs on every page)
   ========================================================================= */

window.EK = window.EK || {};

(() => {
  /* ---------- mobile nav ---------- */
  function initNavToggle(){
    const toggle = document.getElementById('navToggle');
    const nav = document.querySelector('.main-nav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open-mobile');
      toggle.setAttribute('aria-expanded', isOpen);
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('open-mobile');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  /* ---------- active nav link ---------- */
  function markActiveNav(){
    const path = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.main-nav a[data-page]').forEach(a => {
      if (a.dataset.page === path) a.classList.add('active');
    });
  }

  /* ---------- footer year ---------- */
  function setYear(){
    const el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------- toast notifications ---------- */
  let toastHost;
  function toast(message, tone){
    if (!toastHost){
      toastHost = document.createElement('div');
      toastHost.className = 'toast-host';
      document.body.appendChild(toastHost);
    }
    const el = document.createElement('div');
    el.className = 'toast' + (tone ? ' toast-' + tone : '');
    el.textContent = message;
    toastHost.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 300);
    }, 2600);
  }
  window.EK.toast = toast;

  /* ---------- favorites (localStorage) ---------- */
  const FAV_KEY = 'ek_favorites';
  function getFavorites(){
    try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; }
    catch(e){ return []; }
  }
  function isFavorite(id){ return getFavorites().includes(id); }
  function toggleFavorite(id){
    let favs = getFavorites();
    const has = favs.includes(id);
    favs = has ? favs.filter(f => f !== id) : [...favs, id];
    localStorage.setItem(FAV_KEY, JSON.stringify(favs));
    return !has;
  }
  window.EK.favorites = { get: getFavorites, isFavorite, toggle: toggleFavorite };

  /* ---------- hud ticking timecode (used on hero sections) ---------- */
  function startClock(elId){
    const el = document.getElementById(elId);
    if (!el) return;
    let frame = 0;
    setInterval(() => {
      frame++;
      const fps = 24;
      const ff = frame % fps;
      const totalSec = Math.floor(frame / fps);
      const ss = totalSec % 60;
      const mm = Math.floor(totalSec / 60) % 60;
      const hh = Math.floor(totalSec / 3600);
      const pad = n => n.toString().padStart(2, '0');
      el.textContent = `${pad(hh)}:${pad(mm)}:${pad(ss)}:${pad(ff)}`;
    }, 1000 / 24);
  }
  window.EK.startClock = startClock;

  /* ---------- ambient waveform bars ---------- */
  function buildWaveform(elId, bars = 28){
    const wf = document.getElementById(elId);
    if (!wf) return;
    for (let i = 0; i < bars; i++){
      const bar = document.createElement('i');
      const h = 20 + Math.round(Math.sin(i * 0.7) * 15) + Math.round(Math.random() * 20);
      bar.style.height = h + 'px';
      bar.style.animationDelay = (i * 0.05) + 's';
      wf.appendChild(bar);
    }
  }
  window.EK.buildWaveform = buildWaveform;

  document.addEventListener('DOMContentLoaded', () => {
    initNavToggle();
    markActiveNav();
    setYear();
  });
})();
