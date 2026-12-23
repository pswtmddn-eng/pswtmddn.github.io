(() => {
  const API_URL = 'https://script.google.com/macros/s/AKfycbyKz0CvMRsxIw0s_cT2-04VTbwy18guLpI_muXAYJsyahICuyvtXWDTV6PQJcXEZ688/exec';
  const BACKUP_KEY = 'joi_mate_global_undo_backup';
  let lastSnapshot = null;
  let btn = null;

  function createUndoButton() {
    if (document.getElementById('globalUndoBtn')) return;
    btn = document.createElement('button');
    btn.id = 'globalUndoBtn';
    btn.type = 'button';
    btn.textContent = '↩ Undo Last Change';
    btn.style.cssText = `
      display: none;
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 9999;
      background: #f59e0b;
      color: #0f172a;
      border: 2px solid #0f172a;
      border-radius: 99px;
      padding: 10px 16px;
      font-size: 13px;
      font-weight: 900;
      cursor: pointer;
      box-shadow: 0 6px 18px rgba(0,0,0,0.28);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    `;
    btn.addEventListener('click', handleUndo);
    document.body.appendChild(btn);
  }

  function showUndoButton() {
    if (!btn) createUndoButton();
    btn.style.display = 'inline-block';
  }

  function hideUndoButton() {
    if (btn) btn.style.display = 'none';
  }

  async function handleUndo() {
    if (!lastSnapshot) return;
    if (!confirm('Revert the last change and restore the previous state in Google Sheets?')) return;

    btn.textContent = '↩ Reverting...';
    btn.disabled = true;

    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(lastSnapshot)
      });

      // LocalStorage backup keys used across JOI MATE modules
      Object.entries(lastSnapshot).forEach(([k, v]) => {
        if (k === 'historyMap') localStorage.setItem('joi_mate_daily_history_v2', JSON.stringify(v));
        if (k === 'offExtrasMap') localStorage.setItem('joi_mate_daily_off_v1', JSON.stringify(v));
        if (k === 'labourRates') localStorage.setItem('joi_mate_labour_rates_v2', JSON.stringify(v));
        if (k === 'weeklySchedule') localStorage.setItem('joi_mate_weekly_schedule_v3', JSON.stringify(v));
        if (k === 'siteBook') localStorage.setItem('joi_site_book_v2', JSON.stringify(v));
      });

      lastSnapshot = null;
      sessionStorage.removeItem(BACKUP_KEY);
      hideUndoButton();
      alert('Restored successfully. Reloading page...');
      location.reload();
    } catch (e) {
      alert('Failed to revert. Please check your internet connection.');
      btn.textContent = '↩ Undo Last Change';
      btn.disabled = false;
    }
  }

  // Intercept fetch calls to API_URL to auto-snapshot before POST
  const origFetch = window.fetch.bind(window);
  window.fetch = async function (resource, init = {}) {
    const url = typeof resource === 'string' ? resource : (resource && resource.url) || '';
    const method = String((init && init.method) || 'GET').toUpperCase();

    if (url === API_URL && method === 'POST' && init.body) {
      try {
        const res = await origFetch(API_URL);
        const json = await res.json();
        if (json && json.ok && json.data) {
          const sent = JSON.parse(init.body);
          const snap = {};
          Object.keys(sent).forEach(key => {
            if (json.data[key] !== undefined) snap[key] = json.data[key];
          });
          if (Object.keys(snap).length) {
            lastSnapshot = snap;
            sessionStorage.setItem(BACKUP_KEY, JSON.stringify(snap));
            showUndoButton();
          }
        }
      } catch (e) {
        console.warn('Undo snapshot skipped:', e);
      }
    }
    return origFetch(resource, init);
  };

  window.addEventListener('DOMContentLoaded', () => {
    createUndoButton();
    try {
      const saved = sessionStorage.getItem(BACKUP_KEY);
      if (saved) {
        lastSnapshot = JSON.parse(saved);
        showUndoButton();
      }
    } catch {}
  });
})();
