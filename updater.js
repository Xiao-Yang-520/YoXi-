/* 热更新 v2：版本号内嵌，启动不挡首屏；只有主动点「检查更新」才下载新版本 */
(function () {
  const metaTag = n => (document.querySelector('meta[name="' + n + '"]') || {}).content || '';
  const META_VER = metaTag('app-version');
  const META_BUILD = metaTag('app-build');
  const VURL = 'version.json';
  const KEY = 'app-build';

  const LOCAL = (function () {
    try {
      const raw = document.getElementById('appMeta').textContent;
      const o = JSON.parse(raw);
      if (o && o.build) return o;
    } catch (e) { }
    return { version: META_VER, build: META_BUILD, notes: [] };
  })();

  let remote = null;
  let busy = false;

  const el = id => document.getElementById(id);

  async function fetchMeta() {
    try {
      const r = await fetch(VURL + '?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return null;
      const m = await r.json();
      if (!m || !m.build) return null;
      remote = m;
      return m;
    } catch { return null; }
  }

  function toast(msg) { if (window.UI && UI.toast) UI.toast(msg); }

  function show() {
    el('updMask').hidden = false;
    el('updBar').style.width = '0%';
    el('updClose').hidden = true;
  }
  function hide() { el('updMask').hidden = true; }
  function setProgress(p, label) {
    el('updBar').style.width = Math.min(100, Math.max(0, p * 100)).toFixed(1) + '%';
    if (label) el('updText').textContent = label;
  }

  async function fetchWithProgress(url, onProgress) {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error('http ' + res.status);
    const total = Number(res.headers.get('content-length') || 0);
    if (res.body && res.body.getReader) {
      const reader = res.body.getReader();
      let got = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        got += value.length;
        onProgress(total ? Math.min(1, got / total) : 0.6);
      }
    } else {
      await res.text();
      onProgress(1);
    }
  }

  async function apply(m) {
    if (busy) return;
    busy = true;
    el('updTitle').textContent = '正在更新';
    el('updVer').textContent = (m.version || '') + ' · ' + m.build;
    show();

    try {
      setProgress(0.03, '连接更新服务器');
      await fetchWithProgress('index.html?b=' + encodeURIComponent(m.build), p => {
        setProgress(0.05 + p * 0.85, '下载新版本 ' + Math.round(p * 100) + '%');
      });
      setProgress(0.94, '正在应用');
      localStorage.setItem(KEY, m.build);
      localStorage.setItem('app-version', m.version || '');
      setProgress(1, '更新完成，即将刷新');
      setTimeout(() => {
        // 带上新的版本号，绕开 Pages 的十分钟缓存，确保刷新看到的是新版
        location.replace(location.pathname + '?v=' + encodeURIComponent(m.build));
      }, 620);
    } catch (e) {
      setProgress(0, '下载失败，请检查网络');
      el('updText').textContent = '下载失败，请检查网络后重试';
      el('updClose').hidden = false;
      busy = false;
    }
  }

  const Updater = {
    init(footEl, verEl, row, rowSide) {
      if (footEl) footEl.textContent = '版本 ' + META_VER + '　·　本机运行';
      if (verEl) verEl.textContent = '版本 ' + META_VER + '（' + META_BUILD + '）';
      localStorage.setItem(KEY, META_BUILD);

      el('updClose').addEventListener('click', () => { hide(); busy = false; });

      if (row) {
        row.addEventListener('click', async () => {
          if (busy) return;
          const old = rowSide ? rowSide.textContent : '';
          if (rowSide) rowSide.textContent = '检查中';
          const m = await fetchMeta();
          if (!m) {
            if (rowSide) rowSide.textContent = old || '网络不可用';
            toast('网络不可用');
            return;
          }
          if (m.build === META_BUILD) {
            if (rowSide) rowSide.textContent = '当前为最新';
            toast('已经是最新版本');
            return;
          }
          if (rowSide) rowSide.textContent = '发现 ' + (m.version || '新版本');
          apply(m);
        });
      }

      // 静默检查：等页面彻底跑完再问，绝不参与首屏
      const silent = () => {
        fetchMeta().then(m => {
          if (!m || !rowSide) return;
          rowSide.textContent = m.build === META_BUILD ? '当前为最新' : '有新版本';
        });
      };
      if (document.readyState === 'complete') setTimeout(silent, 1500);
      else window.addEventListener('load', () => setTimeout(silent, 1500));
    },

    check() {
      return fetchMeta().then(m => {
        if (m && m.build !== META_BUILD) return apply(m);
        toast('已经是最新版本');
      });
    },

    info() {
      return Promise.resolve(remote || LOCAL);
    }
  };

  window.Updater = Updater;
})();
