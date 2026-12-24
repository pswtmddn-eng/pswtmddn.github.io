(() => {
  const API_URL = 'https://script.google.com/macros/s/AKfycbyKz0CvMRsxIw0s_cT2-04VTbwy18guLpI_muXAYJsyahICuyvtXWDTV6PQJcXEZ688/exec';
  const NOTICE_STORE_KEY = 'joi_mate_notices_v1';
  const READ_KEY = 'joi_mate_notices_read_v1';

  const RECIPIENTS = [
    'ALL (Everyone)',
    'MANAGERS ONLY',
    'MAL',
    'YOUNG',
    'JINO',
    'JUNGBO',
    'PARK'
  ];

  const SENDERS = [
    'MANAGEMENT',
    'MAL',
    'YOUNG',
    'JINO',
    'JUNGBO',
    'PARK'
  ];

  let notices = [];
  let readIds = new Set();
  let isOpen = false;
  let filterMode = 'ALL';

  try {
    const saved = JSON.parse(localStorage.getItem(NOTICE_STORE_KEY) || '[]');
    if (Array.isArray(saved)) notices = saved;
  } catch {}

  try {
    const r = JSON.parse(localStorage.getItem(READ_KEY) || '[]');
    if (Array.isArray(r)) readIds = new Set(r);
  } catch {}

  function saveLocal() {
    localStorage.setItem(NOTICE_STORE_KEY, JSON.stringify(notices));
    localStorage.setItem(READ_KEY, JSON.stringify([...readIds]));
  }

  function injectStyles() {
    if (document.getElementById('jm-notice-style')) return;
    const style = document.createElement('style');
    style.id = 'jm-notice-style';
    style.textContent = `
      .jm-notice-fab {
        position: fixed;
        right: 18px;
        top: 68px;
        z-index: 9998;
        width: 52px;
        height: 52px;
        border-radius: 50%;
        border: 2px solid #0f172a;
        background: #14213d;
        color: #fbbf24;
        font-size: 22px;
        cursor: pointer;
        box-shadow: 0 6px 20px rgba(15, 23, 42, 0.32);
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.15s ease;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .jm-notice-fab:hover { transform: scale(1.07); }
      .jm-notice-badge {
        position: absolute;
        top: -5px;
        right: -5px;
        min-width: 22px;
        height: 22px;
        padding: 0 6px;
        border-radius: 99px;
        background: #dc2626;
        color: #ffffff;
        font-size: 12px;
        font-weight: 900;
        border: 2px solid #ffffff;
        display: none;
        align-items: center;
        justify-content: center;
        line-height: 1;
      }
      .jm-notice-badge.show { display: flex; }

      .jm-notice-overlay {
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.55);
        z-index: 10000;
        align-items: center;
        justify-content: center;
        padding: 16px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .jm-notice-overlay.open { display: flex; }

      .jm-notice-panel {
        width: 100%;
        max-width: 560px;
        max-height: 88vh;
        background: #ffffff;
        color: #0f172a;
        border-radius: 14px;
        border: 2px solid #14213d;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.32);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .jm-np-head {
        background: #14213d;
        color: #ffffff;
        padding: 14px 18px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .jm-np-title { font-size: 15px; font-weight: 900; letter-spacing: 0.04em; text-transform: uppercase; }
      .jm-np-sub { font-size: 11px; color: #fbbf24; font-weight: 700; margin-top: 2px; }
      .jm-np-close {
        background: rgba(255,255,255,0.12);
        border: none;
        color: #ffffff;
        width: 30px;
        height: 30px;
        border-radius: 7px;
        font-size: 16px;
        font-weight: 900;
        cursor: pointer;
      }
      .jm-np-close:hover { background: rgba(255,255,255,0.24); }

      .jm-np-compose {
        padding: 14px 16px;
        background: #f8fafc;
        border-bottom: 1.5px solid #cbd5e1;
      }
      .jm-np-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-bottom: 8px;
      }
      .jm-np-compose label {
        display: block;
        font-size: 10px;
        font-weight: 800;
        color: #475569;
        text-transform: uppercase;
        margin-bottom: 3px;
      }
      .jm-np-compose select,
      .jm-np-compose input[type="text"],
      .jm-np-compose textarea {
        width: 100%;
        background: #ffffff;
        border: 1px solid #94a3b8;
        color: #0f172a;
        border-radius: 7px;
        padding: 7px 9px;
        font-size: 13px;
        font-weight: 600;
        outline: none;
        font-family: inherit;
      }
      .jm-np-compose textarea {
        min-height: 62px;
        resize: vertical;
        margin-top: 6px;
      }
      .jm-np-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 8px;
        gap: 8px;
      }
      .jm-np-urgent-lbl {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 12px;
        font-weight: 800;
        color: #b91c1c;
        cursor: pointer;
      }
      .jm-np-send {
        background: #f59e0b;
        border: none;
        color: #0f172a;
        padding: 8px 16px;
        border-radius: 7px;
        font-size: 13px;
        font-weight: 900;
        cursor: pointer;
      }
      .jm-np-send:hover { background: #fbbf24; }

      .jm-np-filters {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 9px 16px;
        border-bottom: 1px solid #e2e8f0;
        background: #ffffff;
      }
      .jm-np-fbtns { display: flex; gap: 6px; }
      .jm-np-fbtn {
        padding: 4px 10px;
        border-radius: 99px;
        border: 1px solid #cbd5e1;
        background: #f1f5f9;
        color: #334155;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .jm-np-fbtn.active {
        background: #14213d;
        border-color: #14213d;
        color: #fbbf24;
      }
      .jm-np-sync { font-size: 11px; color: #64748b; font-weight: 700; }

      .jm-np-list {
        padding: 12px 16px 16px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
        flex: 1;
        background: #eef2f6;
      }
      .jm-n-card {
        background: #ffffff;
        border: 1.5px solid #cbd5e1;
        border-radius: 10px;
        padding: 11px 13px;
      }
      .jm-n-card.urgent {
        border-color: #dc2626;
        background: #fef2f2;
      }
      .jm-n-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        margin-bottom: 5px;
        flex-wrap: wrap;
      }
      .jm-n-meta { font-size: 11px; font-weight: 800; color: #475569; }
      .jm-n-tag {
        display: inline-block;
        padding: 2px 7px;
        border-radius: 99px;
        font-size: 10px;
        font-weight: 900;
        background: #dbeafe;
        color: #1e40af;
        margin-left: 4px;
      }
      .jm-n-tag.urgent { background: #dc2626; color: #ffffff; }
      .jm-n-title { font-size: 14px; font-weight: 900; color: #0f172a; margin-bottom: 4px; }
      .jm-n-body { font-size: 13px; color: #334155; line-height: 1.45; white-space: pre-wrap; }
      .jm-n-foot {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 8px;
        padding-top: 6px;
        border-top: 1px solid #e2e8f0;
        font-size: 11px;
        color: #64748b;
        font-weight: 600;
      }
      .jm-n-del {
        background: transparent;
        border: none;
        color: #dc2626;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .jm-n-del:hover { text-decoration: underline; }
      .jm-n-empty {
        text-align: center;
        color: #64748b;
        font-size: 13px;
        font-weight: 600;
        padding: 28px 12px;
      }
    `;
    document.head.appendChild(style);
  }

  function buildUI() {
    if (document.getElementById('jmNoticeFab')) return;

    const fab = document.createElement('button');
    fab.id = 'jmNoticeFab';
    fab.type = 'button';
    fab.className = 'jm-notice-fab';
    fab.title = 'Company Notices';
    fab.innerHTML = `✈️<span class="jm-notice-badge" id="jmNoticeBadge">0</span>`;
    fab.addEventListener('click', openPanel);
    document.body.appendChild(fab);

    const overlay = document.createElement('div');
    overlay.id = 'jmNoticeOverlay';
    overlay.className = 'jm-notice-overlay';
    overlay.innerHTML = `
      <div class="jm-notice-panel">
        <div class="jm-np-head">
          <div>
            <div class="jm-np-title">📢 Notice Board</div>
            <div class="jm-np-sub">Company Announcements · JOI MATE</div>
          </div>
          <button type="button" class="jm-np-close" id="jmNoticeClose">✕</button>
        </div>

        <div class="jm-np-compose">
          <div class="jm-np-row">
            <div>
              <label for="jmNoticeFrom">From</label>
              <select id="jmNoticeFrom">${SENDERS.map(s => `<option value="${s}">${s}</option>`).join('')}</select>
            </div>
            <div>
              <label for="jmNoticeTo">To</label>
              <select id="jmNoticeTo">${RECIPIENTS.map(r => `<option value="${r}">${r}</option>`).join('')}</select>
            </div>
          </div>
          <input type="text" id="jmNoticeTitle" placeholder="Title (e.g. Friday safety briefing, Parking update)">
          <textarea id="jmNoticeBody" placeholder="Write announcement..."></textarea>
          <div class="jm-np-actions">
            <label class="jm-np-urgent-lbl"><input type="checkbox" id="jmNoticeUrgent"> Urgent</label>
            <button type="button" class="jm-np-send" id="jmNoticeSend">✈️ Post Notice</button>
          </div>
        </div>

        <div class="jm-np-filters">
          <div class="jm-np-fbtns">
            <button type="button" class="jm-np-fbtn active" data-nf="ALL">All</button>
            <button type="button" class="jm-np-fbtn" data-nf="URGENT">Urgent</button>
          </div>
          <span class="jm-np-sync" id="jmNoticeSync">☁ Syncing...</span>
        </div>

        <div class="jm-np-list" id="jmNoticeList"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.addEventListener('click', e => { if (e.target === overlay) closePanel(); });
    document.getElementById('jmNoticeClose').addEventListener('click', closePanel);
    document.getElementById('jmNoticeSend').addEventListener('click', postNotice);

    overlay.querySelectorAll('.jm-np-fbtn').forEach(btn => {
      btn.addEventListener('click', () => {
        filterMode = btn.dataset.nf;
        overlay.querySelectorAll('.jm-np-fbtn').forEach(b => b.classList.toggle('active', b === btn));
        renderList();
      });
    });
  }

  function updateBadge() {
    const badge = document.getElementById('jmNoticeBadge');
    if (!badge) return;
    const unread = notices.filter(n => !readIds.has(n.id)).length;
    badge.textContent = unread > 99 ? '99+' : String(unread);
    badge.classList.toggle('show', unread > 0);
  }

  function markAllRead() {
    notices.forEach(n => readIds.add(n.id));
    saveLocal();
    updateBadge();
  }

  function openPanel() {
    isOpen = true;
    document.getElementById('jmNoticeOverlay').classList.add('open');
    markAllRead();
    renderList();
    pullNotices();
  }

  function closePanel() {
    isOpen = false;
    document.getElementById('jmNoticeOverlay').classList.remove('open');
  }

  function fmtDate(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso || '';
    return d.toLocaleString('en-GB', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' });
  }

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderList() {
    const listEl = document.getElementById('jmNoticeList');
    if (!listEl) return;

    const filtered = notices
      .filter(n => filterMode === 'ALL' || (filterMode === 'URGENT' && n.urgent))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    if (!filtered.length) {
      listEl.innerHTML = `<div class="jm-n-empty">No announcements yet.</div>`;
      return;
    }

    listEl.innerHTML = filtered.map(n => `
      <div class="jm-n-card ${n.urgent ? 'urgent' : ''}">
        <div class="jm-n-top">
          <div class="jm-n-meta">
            ${esc(n.from)} → <span class="jm-n-tag">${esc(n.to)}</span>
            ${n.urgent ? `<span class="jm-n-tag urgent">URGENT</span>` : ''}
          </div>
          <span style="font-size:11px;color:#64748b;font-weight:700;">${fmtDate(n.createdAt)}</span>
        </div>
        ${n.title ? `<div class="jm-n-title">${esc(n.title)}</div>` : ''}
        <div class="jm-n-body">${esc(n.body)}</div>
        <div class="jm-n-foot">
          <span>Posted to Board &amp; Inbox</span>
          <button type="button" class="jm-n-del" data-del="${esc(n.id)}">Delete</button>
        </div>
      </div>
    `).join('');

    listEl.querySelectorAll('.jm-n-del').forEach(btn => {
      btn.addEventListener('click', () => deleteNotice(btn.dataset.del));
    });
  }

  async function pushNotices() {
    const syncEl = document.getElementById('jmNoticeSync');
    if (syncEl) syncEl.textContent = '☁ Saving...';
    saveLocal();
    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ notices })
      });
      if (syncEl) syncEl.textContent = '☁ Synced';
    } catch {
      if (syncEl) syncEl.textContent = '☁ Offline';
    }
  }

  async function pullNotices() {
    const syncEl = document.getElementById('jmNoticeSync');
    try {
      const res = await fetch(API_URL);
      const json = await res.json();
      if (json && json.ok && json.data && Array.isArray(json.data.notices)) {
        notices = json.data.notices;
        saveLocal();
        if (isOpen) {
          markAllRead();
          renderList();
        } else {
          updateBadge();
        }
      }
      if (syncEl) syncEl.textContent = '☁ Synced';
    } catch {
      if (syncEl) syncEl.textContent = '☁ Offline';
    }
  }

  function postNotice() {
    const from = document.getElementById('jmNoticeFrom').value;
    const to = document.getElementById('jmNoticeTo').value;
    const title = document.getElementById('jmNoticeTitle').value.trim();
    const body = document.getElementById('jmNoticeBody').value.trim();
    const urgent = document.getElementById('jmNoticeUrgent').checked;

    if (!title && !body) {
      alert('Please enter a title or message.');
      return;
    }

    const item = {
      id: 'N-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      from,
      to,
      title,
      body,
      urgent,
      createdAt: new Date().toISOString()
    };

    notices.unshift(item);
    readIds.add(item.id);
    document.getElementById('jmNoticeTitle').value = '';
    document.getElementById('jmNoticeBody').value = '';
    document.getElementById('jmNoticeUrgent').checked = false;

    renderList();
    updateBadge();
    pushNotices();
  }

  function deleteNotice(id) {
    if (!confirm('Delete this notice?')) return;
    notices = notices.filter(n => n.id !== id);
    readIds.delete(id);
    renderList();
    updateBadge();
    pushNotices();
  }

  window.addEventListener('DOMContentLoaded', () => {
    injectStyles();
    buildUI();
    updateBadge();
    pullNotices();
  });
})();
