const JOI_API_URL = 'https://script.google.com/macros/s/AKfycbyKz0CvMRsxIw0s_cT2-04VTbwy18guLpI_muXAYJsyahICuyvtXWDTV6PQJcXEZ688/exec';

window.JoiCloud = {
  timer: null,

  // 구글 시트로 특정 key 저장
  push(key, value, onStatus) {
    if (onStatus) onStatus('☁ Syncing...', 'syncing');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      fetch(JOI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ [key]: value })
      })
      .then(res => res.json())
      .then(json => {
        if (onStatus) onStatus(json && json.ok ? '☁ Synced' : '☁ Error', json && json.ok ? '' : 'err');
      })
      .catch(() => {
        if (onStatus) onStatus('☁ Offline', 'err');
      });
    }, 600);
  },

  // 구글 시트에서 전체 데이터 불러오기
  async pull(onStatus) {
    if (onStatus) onStatus('☁ Loading...', 'syncing');
    try {
      const res = await fetch(JOI_API_URL);
      const json = await res.json();
      if (onStatus) onStatus('☁ Synced', '');
      return (json && json.ok && json.data) ? json.data : {};
    } catch {
      if (onStatus) onStatus('☁ Offline', 'err');
      return null;
    }
  }
};
