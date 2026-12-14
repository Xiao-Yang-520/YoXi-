/* 热更新：比对 version.json，按进度重新缓存资源，完成后自动刷新 */
(function () {
  const VURL = 'version.json';
  const KEY = 'app-build';
  let meta = null;
  let busy = false;

  const mask = document.getElementById('updMask');
  const bar = document.getElementById('updBar');
  const txt = document.getElementById('updText');
  const title = document.getElementById('updTitle');
  const ver = document.getElementById('updVer');
  const closeBtn = document.getElementById('updClose');

  async function fetchMeta() {
    try {
      const r = await fetch(VURL + '?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return null;
      meta = await r.json();
      return meta;
    } catch { return null; }
  }

  function show() {
    mask.hidden = false;
    bar.style.width = '0%';
    closeBtn.hidden = true;
  }
  function hide() { mask.hidden = true; }
  function setProgress(p, label) {
    bar.style.width = Math.min(100, Math.round(p * 100)) + '%';
    if (label) txt.textContent = label;
  }

  async function download(files, onProgress) {
    const total = files.length;
    let done = 0;
    for (const f of files) {
      try {
        const res = await fetch(f, { cache: 'no-store' });
        if (res.ok) {
          const len = Number(res.headers.get('content-length') || 0);
          if (len && res.body && res.body.getReader) {
            const reader = res.body.getReader();
            let got = 0;
            while (true) {
              const { done: end, value } = await reader.read();
              if (end) break;
              got += value.length;
              onProgress((done + Math.min(1, got / len)) / total, f);
            }
          } else {
            await res.text();
          }
        }
      } catch (e) { /* 单个文件失败不阻断整体 */ }
      done++;
      onProgress(done / total, f);
    }
  }

  async function apply(metaData) {
    if (busy) return;
    busy = true;
    title.textContent = '正在更新';
    ver.textContent = metaData.version + ' · ' + metaData.build;
    show();
    const files = (metaData.files || []).slice();
    if (window.caches) {
      const cache = await caches.open('app-' + metaData.build);
      await download(files, (p, f) => {
        setProgress(p * 0.92, '下载 ' + (f || '') + '　' + Math.round(p * 100) + '%');
      });
      // 把新版本资源写入缓存
      for (const f of files) {
        try { await cache.add(new Request(f, { cache: 'reload' })); } catch (e) { }
      }
    } else {
      await download(files, p => setProgress(p * 0.92, '下载中 ' + Math.round(p * 100) + '%'));
    }
    setProgress(0.96, '正在应用…');
    localStorage.setItem(KEY, metaData.build);
    localStorage.setItem('asset-cache-v', metaData.build);
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'CACHE_BUILD', build: metaData.build });
    }
    setProgress(1, '更新完成，即将刷新');
    setTimeout(() => location.reload(), 650);
  }

  async function runUpdate(data, silent) {
    if (busy) return;
    if (!data || !data.files) { if (!silent) UI.toast('更新信息读取失败'); return; }
    await apply(data);
  }

  const Updater = {
    init(footEl, verEl, row, rowSide) {
      fetchMeta().then(m => {
        const local = localStorage.getItem(KEY);
        if (footEl) footEl.textContent = `版本 ${m ? m.version : '--'}　·　本机运行`;
        if (verEl) verEl.textContent = `版本 ${m ? m.version : '--'}（${m ? m.build : '--'}）`;
        if (row) row.addEventListener('click', async () => {
          const fresh = await fetchMeta();
          if (!fresh) return UI.toast('网络不可用');
          if (fresh.build === localStorage.getItem(KEY)) return UI.toast('已经是最新版本');
          if (rowSide) rowSide.textContent = '发现新版本';
          await runUpdate(fresh);
        });
        if (m && local && m.build !== local) runUpdate(m, true);
        if (m && !local) localStorage.setItem(KEY, m.build);
      });
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').catch(() => { });
      }
      closeBtn.addEventListener('click', () => { hide(); busy = false; });
    },
    check() { return fetchMeta().then(m => runUpdate(m)); },
    info() { return meta ? Promise.resolve(meta) : fetchMeta(); }
  };
  window.Updater = Updater;
})();
