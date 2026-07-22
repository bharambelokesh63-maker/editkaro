/* =========================================================================
   EDITKARO.IN — admin.html logic
   Lightweight shared-password admin panel for viewing contact submissions.
   Token = the admin password itself, sent via the x-admin-token header
   and checked server-side on every protected request. Good enough for a
   small/solo project — swap for real auth (sessions, per-user accounts)
   before handling sensitive client data at scale.
   ========================================================================= */

(() => {
  const TOKEN_KEY = 'ek_admin_token';

  const loginPanel = document.getElementById('loginPanel');
  const dashPanel = document.getElementById('dashPanel');
  const loginForm = document.getElementById('loginForm');
  const loginError = document.getElementById('loginError');
  const passwordInput = document.getElementById('adminPassword');
  const logoutBtn = document.getElementById('logoutBtn');
  const list = document.getElementById('submissionList');
  const statusFilter = document.getElementById('statusFilter');
  const refreshBtn = document.getElementById('refreshBtn');
  const emptyAdmin = document.getElementById('emptyAdmin');
  const submissionCount = document.getElementById('submissionCount');

  function getToken(){ return sessionStorage.getItem(TOKEN_KEY); }
  function setToken(t){ sessionStorage.setItem(TOKEN_KEY, t); }
  function clearToken(){ sessionStorage.removeItem(TOKEN_KEY); }

  function showDashboard(){
    loginPanel.hidden = true;
    dashPanel.hidden = false;
    loadSubmissions();
  }
  function showLogin(){
    loginPanel.hidden = false;
    dashPanel.hidden = true;
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    const btn = loginForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Checking…';

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput.value }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Incorrect password.');
      setToken(data.token);
      passwordInput.value = '';
      showDashboard();
    } catch (err) {
      loginError.textContent = err.message;
      loginError.hidden = false;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Enter';
    }
  });

  logoutBtn.addEventListener('click', () => {
    clearToken();
    showLogin();
  });

  async function authedFetch(url, options = {}){
    const res = await fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        'x-admin-token': getToken(),
      },
    });
    if (res.status === 401){
      clearToken();
      showLogin();
      throw new Error('Session expired — log in again.');
    }
    return res;
  }

  async function loadSubmissions(){
    list.innerHTML = '<p class="admin-loading">Loading submissions…</p>';
    try {
      const status = statusFilter.value;
      const qs = status && status !== 'all' ? `?status=${status}` : '';
      const res = await authedFetch(`/api/submissions${qs}`);
      const data = await res.json();
      renderList(data.submissions || []);
    } catch (err) {
      if (err.message.includes('expired')) return;
      list.innerHTML = `<p class="admin-loading">Couldn't load submissions: ${err.message}</p>`;
    }
  }

  function renderList(items){
    submissionCount.textContent = `${items.length} submission${items.length === 1 ? '' : 's'}`;
    emptyAdmin.hidden = items.length !== 0;
    list.hidden = items.length === 0;

    list.innerHTML = items.map(s => `
      <article class="sub-row ${s.status === 'new' ? 'is-new' : ''}" data-id="${s.id}">
        <div class="sub-row-main">
          <div class="sub-row-top">
            <span class="sub-status-dot"></span>
            <strong>${escapeHtml(s.name)}</strong>
            <span class="sub-email">${escapeHtml(s.email)}</span>
            <span class="sub-tag">${escapeHtml(s.project_type || '—')}</span>
            <span class="sub-tag">${escapeHtml(s.budget || 'No budget given')}</span>
            <time>${new Date(s.created_at).toLocaleString()}</time>
          </div>
          <p class="sub-message">${escapeHtml(s.message)}</p>
          ${s.phone ? `<p class="sub-phone">📞 ${escapeHtml(s.phone)}</p>` : ''}
        </div>
        <div class="sub-row-actions">
          <button class="btn-ghost small" data-action="toggle-status" data-id="${s.id}" data-status="${s.status}">
            ${s.status === 'new' ? 'Mark read' : 'Mark unread'}
          </button>
          <button class="btn-ghost small danger" data-action="delete" data-id="${s.id}">Delete</button>
        </div>
      </article>
    `).join('');

    list.querySelectorAll('[data-action="toggle-status"]').forEach(btn => {
      btn.addEventListener('click', () => toggleStatus(btn.dataset.id, btn.dataset.status));
    });
    list.querySelectorAll('[data-action="delete"]').forEach(btn => {
      btn.addEventListener('click', () => deleteSubmission(btn.dataset.id));
    });
  }

  function escapeHtml(str){
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  }

  async function toggleStatus(id, current){
    const next = current === 'new' ? 'read' : 'new';
    try {
      await authedFetch(`/api/submissions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      });
      window.EK.toast('Updated');
      loadSubmissions();
    } catch (err) {
      if (!err.message.includes('expired')) window.EK.toast(err.message, 'error');
    }
  }

  async function deleteSubmission(id){
    if (!confirm('Delete this submission permanently?')) return;
    try {
      await authedFetch(`/api/submissions/${id}`, { method: 'DELETE' });
      window.EK.toast('Deleted');
      loadSubmissions();
    } catch (err) {
      if (!err.message.includes('expired')) window.EK.toast(err.message, 'error');
    }
  }

  statusFilter.addEventListener('change', loadSubmissions);
  refreshBtn.addEventListener('click', loadSubmissions);

  /* ---------- init ---------- */
  if (getToken()) showDashboard();
  else showLogin();
})();
