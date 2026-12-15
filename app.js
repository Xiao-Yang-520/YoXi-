/* 壳层：下边栏、页面切换、时钟、弹层 */
(function () {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));

  /* ---------- 通用 UI ---------- */
  const UI = {
    html(str) {
      const t = document.createElement('template');
      t.innerHTML = str.trim();
      return t.content;
    },
    toast(msg) {
      let el = $('#toast');
      if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.append(el); }
      el.textContent = msg;
      el.classList.add('on');
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.remove('on'), 1700);
    },
    async copy(text) {
      try {
        await navigator.clipboard.writeText(text);
        UI.toast('已复制');
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.append(ta); ta.select();
        document.execCommand('copy'); ta.remove();
        UI.toast('已复制');
      }
    }
  };
  window.UI = UI;

  /* ---------- 底部切换 ---------- */
  const tabs = $$('.tab');
  const indicator = $('#tabIndicator');
  const pages = $$('.page');

  function moveIndicator(idx) {
    const bar = $('#tabbar');
    const w = (bar.clientWidth - 14) / 3;
    indicator.style.transform = `translateX(${7 + idx * w}px)`;
  }

  function switchTab(name) {
    const idx = tabs.findIndex(t => t.dataset.tab === name);
    if (idx < 0) return;
    tabs.forEach((t, i) => t.classList.toggle('is-active', i === idx));
    moveIndicator(idx);
    pages.forEach(p => {
      const on = p.dataset.page === name;
      p.classList.toggle('is-active', on);
      if (on) { p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; }
    });
    if (name === 'tools' && !$('#toolGrid').childElementCount) renderTools();
    if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  tabs.forEach(t => t.addEventListener('click', () => switchTab(t.dataset.tab)));
  window.addEventListener('resize', () => {
    const idx = tabs.findIndex(t => t.classList.contains('is-active'));
    moveIndicator(idx < 0 ? 0 : idx);
  });
  setTimeout(() => moveIndicator(tabs.findIndex(t => t.classList.contains('is-active'))), 40);

  $$('[data-goto]').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.goto)));

  /* ---------- 时间 ---------- */
  const WEEK = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  function greetOf(h) {
    if (h < 5) return '夜深了';
    if (h < 9) return '早上好';
    if (h < 12) return '上午好';
    if (h < 14) return '中午好';
    if (h < 18) return '下午好';
    if (h < 23) return '晚上好';
    return '夜深了';
  }
  function tick() {
    const d = new Date();
    const p = n => String(n).padStart(2, '0');
    $('#clockHM').textContent = `${p(d.getHours())}:${p(d.getMinutes())}`;
    $('#clockS').textContent = p(d.getSeconds());
    $('#dateText').textContent = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日　${WEEK[d.getDay()]}`;
    $('#greet').textContent = greetOf(d.getHours());
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- 工具列表 ---------- */
  const QUICK = ['wheel', 'countdown', 'discount', 'rmb'];
  function toolById(id) { return (window.TOOLS || []).find(t => t.id === id); }
  function tint(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
  }

  function renderQuick() {
    const box = $('#quickGrid');
    box.innerHTML = '';
    QUICK.forEach(id => {
      const t = toolById(id); if (!t) return;
      const b = document.createElement('button');
      b.className = 'qcard';
      b.innerHTML = `<span class="q-ico" style="background:${tint(t.c, .16)};color:${t.c}">${t.icon}</span>
        <span class="q-name">${t.name}</span><span class="q-desc">${t.tag || ''}</span>`;
      b.onclick = () => openTool(t);
      box.append(b);
    });
  }

  function renderTools() {
    const box = $('#toolGrid');
    box.innerHTML = '';
    (window.TOOLS || []).forEach(t => {
      const b = document.createElement('button');
      b.className = 'tcard';
      b.innerHTML = `<span class="t-ico" style="background:${tint(t.c, .15)};color:${t.c}">${t.icon}</span><span>${t.name}</span>`;
      b.onclick = () => openTool(t);
      box.append(b);
    });
  }

  /* ---------- 工具弹层 ---------- */
  const mask = $('#sheetMask'), sheet = $('#sheet'), sheetBody = $('#sheetBody');
  let sheetTimer = null;

  function openTool(tool) {
    clearInterval(sheetTimer);
    sheetBody.innerHTML = '';
    const body = document.createElement('div');
    sheetBody.append(body);
    tool.render(body, UI);
    mask.hidden = false; sheet.hidden = false;
    sheet.classList.remove('is-out');
    document.body.style.overflow = 'hidden';
  }

  function closeSheet() {
    if (sheet.hidden) return;
    clearInterval(sheetTimer);
    sheet.classList.add('is-out');
    setTimeout(() => {
      sheet.hidden = true; mask.hidden = true;
      sheet.classList.remove('is-out');
      sheetBody.innerHTML = '';
      document.body.style.overflow = '';
    }, 220);
  }
  mask.addEventListener('click', closeSheet);
  // 下拉关闭
  let startY = 0, moved = 0;
  const grab = $('#sheetGrab');
  grab.addEventListener('touchstart', e => { startY = e.touches[0].clientY; moved = 0; sheet.style.transition = 'none'; }, { passive: true });
  grab.addEventListener('touchmove', e => {
    moved = Math.max(0, e.touches[0].clientY - startY);
    sheet.style.transform = `translateY(${moved}px)`;
  }, { passive: true });
  grab.addEventListener('touchend', () => {
    sheet.style.transition = '';
    sheet.style.transform = '';
    if (moved > 90) closeSheet();
  });

  /* ---------- 我的 ---------- */
  function fmtSize(bytes) {
    if (!bytes) return '0 MB';
    const mb = bytes / 1048576;
    return mb >= 1 ? mb.toFixed(1) + ' MB' : (bytes / 1024).toFixed(0) + ' KB';
  }
  async function refreshCache() {
    try {
      const est = await navigator.storage.estimate();
      $('#rowCacheSide').textContent = fmtSize(est.usage);
    } catch { $('#rowCacheSide').textContent = '--'; }
  }
  refreshCache();

  $('#rowCache').addEventListener('click', async () => {
    try {
      if (window.caches) {
        const keys = await caches.keys();
        await Promise.all(keys.map(k => caches.delete(k)));
      }
      localStorage.removeItem('asset-cache-v');
      UI.toast('缓存已清理');
      refreshCache();
      setTimeout(() => location.reload(), 600);
    } catch { UI.toast('清理失败，请重试'); }
  });

  /* ---------- 我的：外链 ---------- */
  const LINKS = {
    repo: 'https://github.com/Xiao-Yang-520/YoXi-',
    group: '',                                                 // 群链接，填上就生效
    site: 'https://xiao-yang-520.github.io/YoXi-/'
  };
  function openLink(url, tip) {
    if (!url) { UI.toast(tip || '链接还没设置'); return; }
    // 原生壳里交给系统用 Safari 打开，别在应用内跳走（会白屏卡死）
    try {
      const h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.open;
      if (h) { h.postMessage({ url: url }); return; }
    } catch (e) { /* 忽略 */ }
    // 网页版：复制链接，避免整页被替换
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url);
        UI.toast('链接已复制');
        return;
      }
    } catch (e) { /* 忽略 */ }
    UI.toast('请长按复制链接');
  }
  $('#rowRepo').addEventListener('click', () => openLink(LINKS.repo));
  $('#rowSite').addEventListener('click', () => openLink(LINKS.site));
  $('#rowGroup').addEventListener('click', () => openLink(LINKS.group, '群链接还没设置'));
  if (LINKS.group) $('#rowGroupSide').textContent = '点击加入';

  $('#rowAbout').addEventListener('click', async () => {
    const info = await (window.Updater ? Updater.info() : Promise.resolve(null));
    const logs = (info && info.changelog && info.changelog.length)
      ? info.changelog
      : [{ version: info ? info.version : '--', date: '', notes: info && info.notes ? info.notes : [] }];
    const body = document.createElement('div');
    body.append(UI.html(`
      <h2>关于</h2>
      <p class="sh-sub">苹果工具箱</p>
      <div class="out">
        <div class="kv"><span>版本</span><b>${info ? info.version : '--'}</b></div>
        <div class="kv"><span>构建</span><b>${info ? info.build : '--'}</b></div>
        <div class="kv"><span>更新方式</span><b>热更新</b></div>
      </div>
      <p class="field" style="margin-bottom:0"><label style="margin:0">更新日志</label></p>
      <div class="log">
        ${logs.map(v => `
          <div class="log-item">
            <div class="log-head"><b>${v.version}</b>${v.date ? `<span>${v.date}</span>` : ''}</div>
            <ul class="log-notes">${(v.notes || []).map(n => `<li>${n}</li>`).join('')}</ul>
          </div>`).join('')}
      </div>
      <p class="foot" style="margin-top:18px">所有计算都在本机完成，不收集任何数据</p>
    `));
    sheetBody.innerHTML = ''; sheetBody.append(body);
    mask.hidden = false; sheet.hidden = false;
    sheet.classList.remove('is-out');
    document.body.style.overflow = 'hidden';
  });

  /* ---------- 启动动画 ---------- */
  // 启动页：整屏星空 + 底部图标与名字 + 右上角 3 秒跳过倒计时
  function flickSplash() {
    const sp = document.getElementById('splash');
    if (!sp) return;
    const params = new URLSearchParams(location.search);
    if (params.get('hold') === 'splash') return;

    const native = !!window.__nativeSplash;   // 原生壳在上面盖了同一张启动图
    const skipBtn = document.getElementById('splashSkip');
    const skipTxt = document.getElementById('splashSkipTxt');
    let done = false, left = 3, timer = null;

    const close = () => {
      if (done) return;
      done = true;
      if (timer) clearInterval(timer);
      sp.classList.add('is-hidden');
      setTimeout(() => { if (document.body.contains(sp)) sp.remove(); }, 420);
    };
    const handoff = () => {
      try {
        const h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.splash;
        if (h) h.postMessage('ready');
      } catch (e) { /* 非原生环境忽略 */ }
    };

    requestAnimationFrame(() => requestAnimationFrame(() => {
      // 通知原生壳网页已就绪；3 秒倒计时由原生那边显示
      handoff();
      // 原生环境：网页层立刻让位给原生，避免两层倒计时
      if (native) { setTimeout(close, 260); return; }

      // 独立打开（Safari / 加到主屏幕）：自己走一遍 3 秒倒计时
      // 跳过按钮只做显示，不接受点击，必须等秒数走完
      timer = setInterval(() => {
        left -= 1;
        if (skipTxt) skipTxt.textContent = left > 0 ? '跳过 ' + left : '跳过';
        if (left <= 0) close();
      }, 1000);
    }));

    // 兜底
    setTimeout(close, native ? 3000 : 3600);
  }

  // 硬币图片预先取，进抛硬币页就能立刻显示
  function prefetchCoin() {
    ['assets/coin-front.png', 'assets/coin-back.png'].forEach(src => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  }

  /* ---------- 抛硬币 ---------- */
  const coinScreen = $('#coinScreen');
  const coinEl = $('#coin');
  let coinRot = 0;
  let coinBusy = false;

  window.openCoin = function () {
    if (!coinScreen) return;
    coinScreen.hidden = false;
    document.body.style.overflow = 'hidden';
    const r = $('#coinRes');
    if (!coinBusy) r.textContent = '点下面抛一次';
  };

  function closeCoin() {
    if (!coinScreen) return;
    coinScreen.hidden = true;
    // 如果底下还压着工具弹层，滚动锁不能放开
    const sheetOpen = sheet && !sheet.hidden;
    document.body.style.overflow = sheetOpen ? 'hidden' : '';
  }

  function flipCoin() {
    if (coinBusy || !coinEl) return;
    coinBusy = true;
    const res = $('#coinRes'), shadow = $('#coinShadow');
    const back = Math.random() < 0.5;

    res.textContent = '抛起来了';
    shadow.style.opacity = '.4';
    shadow.style.transform = 'scale(.78)';

    const cur = ((coinRot % 360) + 360) % 360;
    const want = back ? 180 : 0;
    const add = (want - cur + 360) % 360;
    const turns = 4 + Math.floor(Math.random() * 3);
    const finalRot = coinRot + turns * 360 + add;

    coinEl.style.transition = 'transform 2.5s cubic-bezier(.22,.74,.24,1)';
    coinEl.style.transform = `rotateY(${finalRot}deg)`;
    coinRot = finalRot;

    setTimeout(() => {
      res.innerHTML = `<b>${back ? '反面' : '正面'}</b>再来一次`;
      shadow.style.opacity = '1';
      shadow.style.transform = 'scale(1)';
      coinBusy = false;
    }, 2560);
  }

  if (coinScreen) {
    $('#coinGo').addEventListener('click', flipCoin);
    coinEl.addEventListener('click', flipCoin);
    $('#coinBack').addEventListener('click', closeCoin);
  }

  /* ---------- 启动 ---------- */
  function boot() {
    renderQuick();
    const want = (location.hash || '').replace('#', '');
    if (want && ['home', 'tools', 'me'].includes(want)) switchTab(want);
    if (window.Updater) Updater.init($('#footNote'), $('#profileVer'), $('#rowUpdate'), $('#rowUpdateSide'));
    const qs = new URLSearchParams(location.search);
    const tid = qs.get('tool');
    if (tid) { const t = toolById(tid); if (t) setTimeout(() => openTool(t), 260); }
    if (qs.get('sheet') === 'about') setTimeout(() => $('#rowAbout').click(), 300);
    if (qs.get('coin') === '1') setTimeout(() => window.openCoin(), 300);
    if (qs.get('flip') === '1') setTimeout(() => { window.openCoin(); flipCoin(); }, 350);
    flickSplash();
    setTimeout(prefetchCoin, 900);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
