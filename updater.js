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

  /* ---------- 发现新版本：软件内直接下载安装包 ---------- */
  const IPA_PATH = 'dist/ToolBox-unsigned.ipa';
  let shownFor = '';

  function ipaURL(m) {
    return new URL(IPA_PATH + '?c=' + encodeURIComponent(m.build || Date.now()), location.href).href;
  }

  function notes(m) {
    if (Array.isArray(m.notes) && m.notes.length) return m.notes;
    const first = (m.changelog || [])[0];
    return (first && first.notes) || [];
  }

  function openCard(m) {
    const mask = el('verMask');
    if (!mask) return;
    if (shownFor === m.build) { mask.hidden = false; return; }
    shownFor = m.build;
    el('verNo').textContent = (m.version || '') + '　' + (m.build || '');
    const ul = el('verList');
    ul.innerHTML = '';
    notes(m).forEach(t => {
      const li = document.createElement('li');
      li.textContent = t;
      ul.append(li);
    });
    // 纯界面更新：不提供安装包下载，只走热更新
    const ipaBtn = el('verIPA'), hotBtn = el('verHot'), sub = el('verSub');
    if (ipaBtn) ipaBtn.hidden = !!m.webOnly;
    if (hotBtn && m.webOnly) {
      hotBtn.textContent = '立即更新';
      hotBtn.classList.remove('btn-ghost');
      hotBtn.classList.add('btn');
    }
    if (sub && m.webOnly) sub.textContent = '本次是界面更新，几秒装好，不用重装软件';
    mask.hidden = false;
  }

  function closeCard() { el('verMask').hidden = true; }

  function downloadIPA(m) {
    const url = ipaURL(m);
    const name = '苹果工具箱-' + (m.version || '新版本') + '-未签名.ipa';
    const handler = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.update;
    if (handler) {
      closeCard();
      toast('开始下载安装包');
      handler.postMessage({ type: 'ipa', url: url, name: name });
    } else {
      // 非原生环境：交给系统浏览器下载
      location.href = url;
    }
  }

  function bindCard() {
    const ipa = el('verIPA'), hot = el('verHot'), later = el('verLater');
    if (ipa) ipa.addEventListener('click', () => { const m = remote; if (m) downloadIPA(m); });
    if (hot) hot.addEventListener('click', () => { const m = remote; closeCard(); if (m) apply(m); });
    if (later) later.addEventListener('click', closeCard);
  }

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
      bindCard();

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
          openCard(m);
        });
      }

      // 静默检查：等页面彻底跑完再问，绝不参与首屏
      const silent = () => {
        fetchMeta().then(m => {
          if (!m) return;
          if (rowSide) rowSide.textContent = m.build === META_BUILD ? '当前为最新' : '有新版本';
          if (m.build === META_BUILD) return;
          // 有新版本：给一张卡片，软件里就能下安装包
          const seen = sessionStorage.getItem('verPrompt');
          if (seen === m.build) return;
          sessionStorage.setItem('verPrompt', m.build);
          openCard(m);
        });
      };
      if (document.readyState === 'complete') setTimeout(silent, 2600);
      else window.addEventListener('load', () => setTimeout(silent, 2600));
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
