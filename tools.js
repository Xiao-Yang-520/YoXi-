/* 工具箱：每个工具的界面与逻辑都在这里 */
(function () {
  const S = {
    key: '<svg viewBox="0 0 24 24"><rect x="5.2" y="10.4" width="13.6" height="9.4" rx="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8.4 10.4V8.2a3.6 3.6 0 0 1 7.2 0v2.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M12 14v2.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    dice: '<svg viewBox="0 0 24 24"><rect x="4.5" y="4.5" width="15" height="15" rx="4" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="9" cy="9" r="1.1" fill="currentColor"/><circle cx="15" cy="15" r="1.1" fill="currentColor"/><circle cx="15" cy="9" r="1.1" fill="currentColor"/><circle cx="9" cy="15" r="1.1" fill="currentColor"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.6V12l3.2 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/></svg>',
    code: '<svg viewBox="0 0 24 24"><path d="M8.4 8 5 12l3.4 4M15.6 8 19 12l-3.4 4M13.4 5.5l-2.8 13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ruler: '<svg viewBox="0 0 24 24"><rect x="3.4" y="8.2" width="17.2" height="7.6" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M7.6 8.6v3M11.4 8.6v2M15.2 8.6v3M19 8.6v2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    palette: '<svg viewBox="0 0 24 24"><path d="M12 4.2a7.8 7.8 0 0 0 0 15.6c1.4 0 2-.9 2-1.8 0-1.2-1-1.6-1-2.6 0-.8.7-1.4 1.6-1.4h1.6a3.6 3.6 0 0 0 3.6-3.6c0-3.4-3.5-6.2-7.8-6.2z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="9" cy="10" r="1.15" fill="currentColor"/><circle cx="13.4" cy="8.4" r="1.15" fill="currentColor"/></svg>',
    text: '<svg viewBox="0 0 24 24"><path d="M5 6.6h14M5 12h9M5 17.4h11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    body: '<svg viewBox="0 0 24 24"><circle cx="12" cy="6.4" r="2.7" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 9.6v6m0 0-3.2 4.2M12 15.6l3.2 4.2M7.6 11.4h8.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/></svg>',
    cash: '<svg viewBox="0 0 24 24"><rect x="3.4" y="6.6" width="17.2" height="10.8" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6.6 10v4M17.4 10v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    wheel: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 3.6v16.8M3.6 12h16.8M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/></svg>',
    calendar: '<svg viewBox="0 0 24 24"><rect x="3.8" y="5.6" width="16.4" height="14.6" rx="3.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3.8 10.2h16.4M8.4 3.6v3.4M15.6 3.6v3.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M7.8 14h2M13.4 14h2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    bank: '<svg viewBox="0 0 24 24"><path d="M3.8 10.2 12 5l8.2 5.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.8 10.6v7.2M10 10.6v7.2M14 10.6v7.2M18.2 10.6v7.2M3.6 19.6h16.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    tag: '<svg viewBox="0 0 24 24"><path d="M11.2 3.8H5.4a1.6 1.6 0 0 0-1.6 1.6v5.8c0 .42.17.83.47 1.13l7.4 7.4a1.6 1.6 0 0 0 2.26 0l5.8-5.8a1.6 1.6 0 0 0 0-2.26l-7.4-7.4a1.6 1.6 0 0 0-1.13-.47z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="8.3" cy="8.3" r="1.3" fill="currentColor"/></svg>'
  };

  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  /* ---------- 1 随机密码 ---------- */
  function passw(body, ui) {
    body.append(ui.html(`
      <h2>随机密码</h2>
      <p class="sh-sub">本地生成，不联网</p>
      <div class="out mono" id="pwOut">点击生成</div>
      <div class="meter"><i id="pwMeter"></i></div>
      <div class="field"><label>长度 <b id="pwLen">16</b></label>
        <input type="range" id="pwRange" min="8" max="32" value="16">
      </div>
      <div class="field"><label>包含字符</label>
        <div class="chips" id="pwChips">
          <button class="chip on" data-k="upper">大写</button>
          <button class="chip on" data-k="lower">小写</button>
          <button class="chip on" data-k="digit">数字</button>
          <button class="chip on" data-k="sym">符号</button>
        </div>
      </div>
      <button class="btn" id="pwGen">生成密码</button>
      <button class="btn-ghost" id="pwCopy">复制</button>
    `));
    const out = body.querySelector('#pwOut'), meter = body.querySelector('#pwMeter');
    const range = body.querySelector('#pwRange'), lenEl = body.querySelector('#pwLen');
    const set = { upper: true, lower: true, digit: true, sym: true };
    const sets = {
      upper: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
      lower: 'abcdefghijkmnopqrstuvwxyz',
      digit: '23456789',
      sym: '!@#$%^&*-_=+?'
    };
    let last = '';
    const gen = () => {
      let pool = '', all = '';
      Object.keys(set).forEach(k => { if (set[k]) pool += sets[k]; all += sets[k]; });
      if (!pool) pool = sets.lower + sets.digit;
      let s = '';
      Object.keys(set).forEach(k => { if (set[k]) s += pick(sets[k]); });
      while (s.length < Number(range.value)) s += pick(pool);
      s = s.split('').sort(() => Math.random() - .5).join('');
      last = s;
      out.textContent = s;
      const score = Math.min(100, Math.round((s.length / 32) * 55 + (new Set(s).size / s.length) * 45));
      meter.style.width = score + '%';
      meter.style.background = score > 78 ? '#30d158' : score > 52 ? '#ff9f0a' : '#ff453a';
    };
    range.oninput = () => { lenEl.textContent = range.value; gen(); };
    body.querySelector('#pwChips').onclick = e => {
      const c = e.target.closest('.chip'); if (!c) return;
      c.classList.toggle('on'); set[c.dataset.k] = c.classList.contains('on'); gen();
    };
    body.querySelector('#pwGen').onclick = gen;
    body.querySelector('#pwCopy').onclick = () => ui.copy(last || out.textContent);
    gen();
  }

  /* ---------- 2 随机数 / 决定器 ---------- */
  function randomNum(body, ui) {
    body.append(ui.html(`
      <h2>随机数</h2>
      <p class="sh-sub">取一个区间里的整数</p>
      <div class="row2">
        <div class="field"><label>最小值</label><input class="input" id="rMin" type="number" value="1" inputmode="numeric"></div>
        <div class="field"><label>最大值</label><input class="input" id="rMax" type="number" value="100" inputmode="numeric"></div>
      </div>
      <div class="out"><div class="big" id="rOut">--</div></div>
      <button class="btn" id="rGo">摇一个</button>
      <button class="btn-ghost" id="rCoin">抛硬币</button>
    `));
    const out = body.querySelector('#rOut');
    body.querySelector('#rGo').onclick = () => {
      let a = Math.ceil(Number(body.querySelector('#rMin').value) || 0);
      let b = Math.floor(Number(body.querySelector('#rMax').value) || 0);
      if (b < a) [a, b] = [b, a];
      out.textContent = a + Math.floor(Math.random() * (b - a + 1));
    };
    body.querySelector('#rCoin').onclick = () => {
      out.textContent = Math.random() < .5 ? '正面' : '反面';
    };
  }

  /* ---------- 3 时间戳 ---------- */
  function timestamp(body, ui) {
    body.append(ui.html(`
      <h2>时间戳</h2>
      <p class="sh-sub">秒 / 毫秒与日期互转</p>
      <div class="out" id="tsNow"></div>
      <div class="field"><label>时间戳</label><input class="input" id="tsIn" placeholder="例如 1765716000" inputmode="numeric"></div>
      <button class="btn-ghost" id="tsToDate">转成日期</button>
      <div class="field"><label>日期时间</label><input class="input" id="dtIn" type="datetime-local"></div>
      <button class="btn-ghost" id="dtToTs">转成时间戳</button>
      <div class="out" id="tsOut"><span class="hint">结果会显示在这里</span></div>
    `));
    const nowEl = body.querySelector('#tsNow'), out = body.querySelector('#tsOut');
    const tick = () => {
      const d = new Date();
      nowEl.innerHTML = `<span class="hint">当前</span><br><span class="big">${Math.floor(d.getTime() / 1000)}</span>
        <div class="hint" style="margin-top:6px">${fmt(d)}</div>`;
    };
    const fmt = d => {
      const p = n => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
    };
    tick(); const t = setInterval(tick, 1000);
    body.dataset.timer = t;
    body.querySelector('#tsToDate').onclick = () => {
      const v = body.querySelector('#tsIn').value.trim();
      if (!v) return ui.toast('先填时间戳');
      const n = Number(v);
      if (isNaN(n)) return ui.toast('不是有效数字');
      const d = new Date(v.length > 11 ? n : n * 1000);
      out.innerHTML = `<div class="big" style="font-size:20px">${fmt(d)}</div><div class="hint" style="margin-top:6px">${d.toLocaleString('zh-CN')}</div>`;
    };
    body.querySelector('#dtToTs').onclick = () => {
      const v = body.querySelector('#dtIn').value;
      if (!v) return ui.toast('先选日期时间');
      const d = new Date(v);
      out.innerHTML = `<div class="kv"><span>秒</span><b>${Math.floor(d.getTime() / 1000)}</b></div><div class="kv"><span>毫秒</span><b>${d.getTime()}</b></div>`;
    };
  }

  /* ---------- 4 Base64 ---------- */
  function base64(body, ui) {
    body.append(ui.html(`
      <h2>Base64</h2>
      <p class="sh-sub">支持中文，UTF-8 编码</p>
      <div class="field"><label>原文</label><textarea class="input" id="b64In" rows="4" placeholder="输入要编码的文字"></textarea></div>
      <div class="row2" style="margin-top:14px">
        <button class="btn-ghost" style="margin:0" id="b64Enc">编码</button>
        <button class="btn-ghost" style="margin:0" id="b64Dec">解码</button>
      </div>
      <div class="out mono" id="b64Out"><span class="hint">结果</span></div>
    `));
    const i = body.querySelector('#b64In'), o = body.querySelector('#b64Out');
    body.querySelector('#b64Enc').onclick = () => {
      try {
        o.textContent = btoa(String.fromCharCode(...new TextEncoder().encode(i.value)));
      } catch { ui.toast('编码失败'); }
    };
    body.querySelector('#b64Dec').onclick = () => {
      try {
        const bytes = Uint8Array.from(atob(i.value.trim()), c => c.charCodeAt(0));
        o.textContent = new TextDecoder().decode(bytes);
      } catch { o.innerHTML = '<span class="hint">不是有效的 Base64 文本</span>'; }
    };
  }

  /* ---------- 5 单位换算 ---------- */
  function unit(body, ui) {
    const groups = {
      '长度': { m: 1, km: 1000, cm: .01, mm: .001, '英寸': .0254, '英尺': .3048, '里': 500 },
      '重量': { '千克': 1, '克': .001, '吨': 1000, '斤': .5, '磅': .4535924, '盎司': .0283495 },
      '温度': null
    };
    body.append(ui.html(`
      <h2>单位换算</h2>
      <p class="sh-sub">长度、重量、温度</p>
      <div class="chips" id="uChips">
        <button class="chip on" data-g="长度">长度</button>
        <button class="chip" data-g="重量">重量</button>
        <button class="chip" data-g="温度">温度</button>
      </div>
      <div class="field"><label>数值</label><input class="input" id="uVal" type="number" value="1" inputmode="decimal"></div>
      <div class="row2">
        <div class="field"><label>从</label><select class="input" id="uFrom"></select></div>
        <div class="field"><label>到</label><select class="input" id="uTo"></select></div>
      </div>
      <div class="out"><div class="big" id="uOut">--</div></div>
    `));
    const from = body.querySelector('#uFrom'), to = body.querySelector('#uTo');
    const val = body.querySelector('#uVal'), out = body.querySelector('#uOut');
    let g = '长度';
    const fill = () => {
      if (g === '温度') {
        from.innerHTML = to.innerHTML = ['摄氏度', '华氏度', '开尔文'].map(x => `<option>${x}</option>`).join('');
        to.selectedIndex = 1;
      } else {
        const keys = Object.keys(groups[g]);
        from.innerHTML = to.innerHTML = keys.map(k => `<option>${k}</option>`).join('');
        to.selectedIndex = 1;
      }
      calc();
    };
    const calc = () => {
      const v = Number(val.value);
      if (isNaN(v)) { out.textContent = '--'; return; }
      let r;
      if (g === '温度') {
        const a = from.value, b = to.value;
        let c = a === '摄氏度' ? v : a === '华氏度' ? (v - 32) * 5 / 9 : v - 273.15;
        r = b === '摄氏度' ? c : b === '华氏度' ? c * 9 / 5 + 32 : c + 273.15;
      } else {
        r = v * groups[g][from.value] / groups[g][to.value];
      }
      out.textContent = (Math.round(r * 1e6) / 1e6).toString();
    };
    body.querySelector('#uChips').onclick = e => {
      const c = e.target.closest('.chip'); if (!c) return;
      body.querySelectorAll('#uChips .chip').forEach(x => x.classList.remove('on'));
      c.classList.add('on'); g = c.dataset.g; fill();
    };
    [val, from, to].forEach(el => el.addEventListener('input', calc));
    fill();
  }

  /* ---------- 6 颜色 ---------- */
  function color(body, ui) {
    body.append(ui.html(`
      <h2>颜色</h2>
      <p class="sh-sub">取色、换算、对比度参考</p>
      <div class="field"><label>选择颜色</label><input class="input" type="color" id="cPick" value="#0a84ff" style="height:56px;padding:6px"></div>
      <div class="out" id="cOut"></div>
      <button class="btn-ghost" id="cCopy">复制 HEX</button>
    `));
    const pick = body.querySelector('#cPick'), out = body.querySelector('#cOut');
    const hex2rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const rgb2hsl = (r, g, b) => {
      r /= 255; g /= 255; b /= 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
      let h = 0, s = 0;
      if (mx !== mn) {
        const d = mx - mn;
        s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
        h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? ((b - r) / d + 2) : ((r - g) / d + 4);
        h *= 60;
      }
      return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
    };
    const render = () => {
      const hex = pick.value.toUpperCase();
      const [r, g, b] = hex2rgb(hex);
      const [h, s, l] = rgb2hsl(r, g, b);
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      out.innerHTML = `
        <div class="kv"><span>HEX</span><b>${hex}</b></div>
        <div class="kv"><span>RGB</span><b>${r}, ${g}, ${b}</b></div>
        <div class="kv"><span>HSL</span><b>${h}°, ${s}%, ${l}%</b></div>
        <div class="kv"><span>文字建议</span><b>${lum > .62 ? '用深色字' : '用浅色字'}</b></div>`;
    };
    pick.oninput = render; render();
    body.querySelector('#cCopy').onclick = () => ui.copy(pick.value.toUpperCase());
  }

  /* ---------- 7 文字统计 ---------- */
  function textStat(body, ui) {
    body.append(ui.html(`
      <h2>文字统计</h2>
      <p class="sh-sub">字数、行数、中英文字符</p>
      <div class="field"><textarea class="input" id="tIn" rows="6" placeholder="把文字粘进来"></textarea></div>
      <div class="out" id="tOut"></div>
    `));
    const i = body.querySelector('#tIn'), o = body.querySelector('#tOut');
    const calc = () => {
      const v = i.value;
      const chars = [...v].length;
      const noSpace = [...v.replace(/\s/g, '')].length;
      const cn = (v.match(/[\u4e00-\u9fa5]/g) || []).length;
      const en = (v.match(/[a-zA-Z]/g) || []).length;
      const num = (v.match(/[0-9]/g) || []).length;
      const lines = v ? v.split('\n').length : 0;
      o.innerHTML = `
        <div class="kv"><span>总字符</span><b>${chars}</b></div>
        <div class="kv"><span>不含空格</span><b>${noSpace}</b></div>
        <div class="kv"><span>中文</span><b>${cn}</b></div>
        <div class="kv"><span>英文</span><b>${en}</b></div>
        <div class="kv"><span>数字</span><b>${num}</b></div>
        <div class="kv"><span>行数</span><b>${lines}</b></div>`;
    };
    i.addEventListener('input', calc); calc();
  }

  /* ---------- 8 BMI ---------- */
  function bmi(body, ui) {
    body.append(ui.html(`
      <h2>身体质量</h2>
      <p class="sh-sub">BMI 只是参考，不作为诊断</p>
      <div class="row2">
        <div class="field"><label>身高（厘米）</label><input class="input" id="bH" type="number" value="170" inputmode="decimal"></div>
        <div class="field"><label>体重（公斤）</label><input class="input" id="bW" type="number" value="65" inputmode="decimal"></div>
      </div>
      <div class="out" id="bOut"></div>
    `));
    const h = body.querySelector('#bH'), w = body.querySelector('#bW'), o = body.querySelector('#bOut');
    const calc = () => {
      const H = Number(h.value) / 100, W = Number(w.value);
      if (!H || !W) { o.innerHTML = '<span class="hint">填入身高体重</span>'; return; }
      const v = W / (H * H);
      let label = '正常', color = '#30d158';
      if (v < 18.5) { label = '偏轻'; color = '#ff9f0a'; }
      else if (v >= 24 && v < 28) { label = '偏重'; color = '#ff9f0a'; }
      else if (v >= 28) { label = '肥胖'; color = '#ff453a'; }
      o.innerHTML = `
        <div class="big" style="color:${color}">${v.toFixed(1)}</div>
        <div class="hint" style="margin-top:6px">${label}　参考区间 18.5 – 23.9</div>`;
    };
    [h, w].forEach(el => el.addEventListener('input', calc)); calc();
  }

  /* ---------- 9 金额大写 ---------- */
  function rmb(body, ui) {
    body.append(ui.html(`
      <h2>金额大写</h2>
      <p class="sh-sub">开票、写收据常用</p>
      <div class="field"><label>金额（元）</label><input class="input" id="mIn" type="text" inputmode="decimal" placeholder="例如 1234.56"></div>
      <div class="out" id="mOut"><span class="hint">输入后自动转换</span></div>
      <button class="btn-ghost" id="mCopy">复制大写</button>
    `));
    const i = body.querySelector('#mIn'), o = body.querySelector('#mOut');
    let last = '';
    const calc = () => {
      const raw = i.value.trim();
      if (!/^\d+(\.\d{0,2})?$/.test(raw)) { o.innerHTML = '<span class="hint">只支持数字，最多两位小数</span>'; last = ''; return; }
      last = upper(raw);
      o.innerHTML = `<div style="font-size:17px;line-height:1.7;letter-spacing:.02em">${last}</div>`;
    };
    const upper = n => {
      const D = '零壹贰叁肆伍陆柒捌玖';
      const U = ['', '拾', '佰', '仟'];
      const G = ['', '万', '亿', '万亿'];
      let [int, dec] = n.split('.');
      dec = (dec || '').padEnd(2, '0').slice(0, 2);
      int = int.replace(/^0+/, '') || '0';
      let out = '';
      if (int === '0') out = '零';
      else {
        let gi = 0;
        while (int.length) {
          const part = int.slice(-4); int = int.slice(0, -4);
          let s = '', zero = false;
          for (let k = 0; k < part.length; k++) {
            const d = Number(part[part.length - 1 - k]);
            if (d === 0) { zero = true; }
            else { s = D[d] + U[k] + (zero ? '零' : '') + s; zero = false; }
          }
          if (s) out = s + G[gi] + out;
          else if (out) out = '零' + out;
          gi++;
        }
        out = out.replace(/零+/g, '零').replace(/零$/, '');
      }
      const jiao = Number(dec[0]), fen = Number(dec[1]);
      let tail = '';
      if (jiao === 0 && fen === 0) tail = '整';
      else {
        tail = (jiao ? D[jiao] + '角' : (Number(int) ? '零' : '')) + (fen ? D[fen] + '分' : (jiao ? '整' : ''));
      }
      return out + '元' + tail;
    };
    i.addEventListener('input', calc);
    body.querySelector('#mCopy').onclick = () => last ? ui.copy(last) : ui.toast('还没有可复制的结果');
  }

  /* ---------- 10 转盘 ---------- */
  function wheel(body, ui) {
    const PRESETS = {
      eat: ['火锅', '烧烤', '炒菜', '面食', '寿司', '汉堡', '粥粉面', '轻食'],
      drink: ['美式', '拿铁', '奶茶', '果汁', '气泡水', '热茶'],
      play: ['看电影', '散步', '打球', '逛街', '在家躺', '看书']
    };
    const COLORS = ['#1a6fd4', '#2f9e5c', '#c9762a', '#c53d5c', '#4f4bc4', '#2a8fae', '#9550bd', '#b99b2e'];

    body.append(ui.html(`
      <h2>转盘</h2>
      <p class="sh-sub">吃什么、喝什么、干嘛去，交给它</p>
      <div class="chips" id="wPresets">
        <button class="chip on" data-p="eat">吃什么</button>
        <button class="chip" data-p="drink">喝什么</button>
        <button class="chip" data-p="play">做什么</button>
      </div>
      <div class="wheel-wrap">
        <canvas class="wheel-canvas" id="wCanvas" width="520" height="520"></canvas>
        <span class="wheel-ptr" aria-hidden="true"></span>
      </div>
      <div class="wheel-res" id="wRes"><span class="hint">点下面开始转</span></div>
      <button class="btn" id="wGo">转一下</button>
      <button class="btn-ghost" id="wEditBtn">改选项</button>
      <div class="field" id="wEdit" hidden>
        <label>每行一个选项，2 到 10 个</label>
        <textarea class="input" id="wText" rows="6"></textarea>
      </div>
    `));

    const canvas = body.querySelector('#wCanvas');
    const res = body.querySelector('#wRes');
    const ctx = canvas.getContext('2d');
    const SIZE = 260, R = SIZE / 2 - 4, CX = SIZE / 2, CY = SIZE / 2;
    const REDUCE = !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let opts = PRESETS.eat.slice();
    let rot = -Math.PI / 2;
    let spinning = false;

    ctx.scale(2, 2);

    function draw() {
      const n = opts.length;
      const step = Math.PI * 2 / n;
      ctx.clearRect(0, 0, SIZE, SIZE);

      for (let i = 0; i < n; i++) {
        const a0 = rot + i * step;
        const a1 = a0 + step;
        ctx.beginPath();
        ctx.moveTo(CX, CY);
        ctx.arc(CX, CY, R, a0, a1);
        ctx.closePath();
        ctx.fillStyle = COLORS[i % COLORS.length];
        ctx.globalAlpha = .92;
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.save();
        ctx.translate(CX, CY);
        const mid = a0 + step / 2;
        ctx.rotate(mid);
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        const fs = n > 8 ? 11 : n > 6 ? 13 : 15;
        ctx.font = `600 ${fs}px -apple-system,"PingFang SC",system-ui,sans-serif`;
        const label = opts[i].length > 7 ? opts[i].slice(0, 7) : opts[i];
        if (Math.cos(mid) < 0) {
          ctx.rotate(Math.PI);
          ctx.textAlign = 'left';
          ctx.fillText(label, -(R - 13), 0);
        } else {
          ctx.textAlign = 'right';
          ctx.fillText(label, R - 13, 0);
        }
        ctx.restore();
      }

      ctx.beginPath();
      ctx.arc(CX, CY, R, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,.16)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(CX, CY, 15, 0, Math.PI * 2);
      ctx.fillStyle = '#12141a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.18)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    function spin() {
      if (spinning || opts.length < 2) return;
      spinning = true;
      res.innerHTML = '<span class="hint">转动中</span>';

      const n = opts.length;
      const step = Math.PI * 2 / n;
      const idx = Math.floor(Math.random() * n);
      const target = -Math.PI / 2 - (idx * step + step / 2);
      let delta = (target - rot) % (Math.PI * 2);
      if (delta < 0) delta += Math.PI * 2;
      const turns = REDUCE ? 1 : 5 + Math.floor(Math.random() * 3);
      const total = delta + turns * Math.PI * 2;
      const from = rot;
      const dur = REDUCE ? 500 : 2650;
      const t0 = performance.now();

      function frame(t) {
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3.2);
        rot = from + total * e;
        draw();
        if (p < 1) requestAnimationFrame(frame);
        else {
          rot = target;
          draw();
          spinning = false;
          res.innerHTML = opts[idx];
        }
      }
      requestAnimationFrame(frame);
    }

    function syncText() { body.querySelector('#wText').value = opts.join('\n'); }

    body.querySelector('#wGo').onclick = spin;
    canvas.onclick = spin;

    body.querySelector('#wPresets').onclick = e => {
      const c = e.target.closest('.chip');
      if (!c || spinning) return;
      body.querySelectorAll('#wPresets .chip').forEach(x => x.classList.remove('on'));
      c.classList.add('on');
      opts = PRESETS[c.dataset.p].slice();
      rot = -Math.PI / 2;
      res.innerHTML = '<span class="hint">点下面开始转</span>';
      syncText();
      draw();
    };

    body.querySelector('#wEditBtn').onclick = () => {
      const box = body.querySelector('#wEdit');
      box.hidden = !box.hidden;
      if (!box.hidden) syncText();
    };

    body.querySelector('#wText').addEventListener('input', e => {
      const list = e.target.value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 10);
      if (list.length < 2) return;
      opts = list;
      rot = -Math.PI / 2;
      res.innerHTML = '<span class="hint">选项已更新</span>';
      draw();
    });

    syncText();
    draw();
  }

  /* ---------- 11 日期倒数 ---------- */
  function countdown(body, ui) {
    const WEEK = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const pad = n => String(n).padStart(2, '0');
    const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    body.append(ui.html(`
      <h2>日期倒数</h2>
      <p class="sh-sub">还有几天、过去几天，一眼看清</p>
      <div class="chips" id="cdQuick">
        <button class="chip" data-d="0">今天</button>
        <button class="chip" data-d="1">明天</button>
        <button class="chip" data-d="7">一周后</button>
        <button class="chip" data-d="30">一个月后</button>
      </div>
      <div class="field"><label>目标日期</label><input class="input" type="date" id="cdDate"></div>
      <div class="out" id="cdOut"><span class="hint">选个日期</span></div>
    `));

    const input = body.querySelector('#cdDate');
    const out = body.querySelector('#cdOut');
    const today = new Date();
    input.value = iso(today);

    const calc = () => {
      if (!input.value) { out.innerHTML = '<span class="hint">选个日期</span>'; return; }
      const t = new Date(input.value + 'T00:00:00');
      const now = new Date(); now.setHours(0, 0, 0, 0);
      const diff = Math.round((t - now) / 86400000);
      const abs = Math.abs(diff);
      const weeks = Math.floor(abs / 7), days = abs % 7;
      const word = diff === 0 ? '就是今天' : diff > 0 ? `还有 ${abs} 天` : `已过去 ${abs} 天`;
      const tail = abs >= 7 ? `${weeks} 周${days ? ' 零 ' + days + ' 天' : ''}` : `${days} 天`;
      out.innerHTML = `
        <div class="big" style="color:${diff === 0 ? '#30d158' : diff > 0 ? '#5ac8fa' : 'rgba(245,246,248,.5)'}">${word}</div>
        <div class="kv" style="margin-top:8px"><span>目标日期</span><b>${input.value}　${WEEK[t.getDay()]}</b></div>
        <div class="kv"><span>相差</span><b>${tail}</b></div>
        <div class="kv"><span>折算小时</span><b>${abs * 24} 小时</b></div>`;
    };

    body.querySelector('#cdQuick').onclick = e => {
      const c = e.target.closest('.chip');
      if (!c) return;
      const d = new Date(); d.setDate(d.getDate() + Number(c.dataset.d));
      input.value = iso(d);
      calc();
    };
    input.addEventListener('input', calc);
    calc();
  }

  /* ---------- 12 月供计算 ---------- */
  function loan(body, ui) {
    const fmt = n => (Math.round(n * 100) / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    body.append(ui.html(`
      <h2>月供计算</h2>
      <p class="sh-sub">等额本息与等额本金，都能看</p>
      <div class="field"><label>贷款金额（元）</label><input class="input" id="lP" type="number" inputmode="decimal" value="1000000"></div>
      <div class="row2">
        <div class="field"><label>年利率（%）</label><input class="input" id="lR" type="number" inputmode="decimal" value="4.2" step="0.01"></div>
        <div class="field"><label>年限（年）</label><input class="input" id="lY" type="number" inputmode="numeric" value="30"></div>
      </div>
      <div class="out" id="lOut"></div>
    `));

    const P = body.querySelector('#lP'), R = body.querySelector('#lR'), Y = body.querySelector('#lY');
    const out = body.querySelector('#lOut');

    const calc = () => {
      const p = Number(P.value), rate = Number(R.value) / 100 / 12, years = Number(Y.value);
      const n = Math.round(years * 12);
      if (!p || p <= 0 || !n || n <= 0 || isNaN(rate)) { out.innerHTML = '<span class="hint">填入金额、利率、年限</span>'; return; }

      let rows = '';
      if (rate === 0) {
        rows = `<div class="kv"><span>每月还款</span><b>${fmt(p / n)}</b></div>
                <div class="kv"><span>总利息</span><b>0.00</b></div>`;
      } else {
        const f = Math.pow(1 + rate, n);
        const m = p * rate * f / (f - 1);
        const total = m * n;
        const first = p / n + p * rate;
        const last = p / n + (p / n) * rate;
        const total2 = p * rate * (n + 1) / 2;
        rows = `
          <div class="kv"><span>等额本息 月供</span><b style="color:#5ac8fa">${fmt(m)}</b></div>
          <div class="kv"><span>总利息</span><b>${fmt(total - p)}</b></div>
          <div class="kv"><span>还款总额</span><b>${fmt(total)}</b></div>
          <div class="kv"><span>等额本金 首月</span><b>${fmt(first)}</b></div>
          <div class="kv"><span>等额本金 末月</span><b>${fmt(last)}</b></div>
          <div class="kv"><span>等额本金 总利息</span><b>${fmt(total2)}</b></div>`;
      }
      out.innerHTML = rows + `<div class="hint" style="margin-top:10px">共 ${n} 期，结果仅供参考，以银行为准</div>`;
    };

    [P, R, Y].forEach(el => el.addEventListener('input', calc));
    calc();
  }

  /* ---------- 13 折扣计算 ---------- */
  function discount(body, ui) {
    const fmt = n => (Math.round(n * 100) / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    body.append(ui.html(`
      <h2>折扣计算</h2>
      <p class="sh-sub">几折到手多少、省多少</p>
      <div class="row2">
        <div class="field"><label>原价（元）</label><input class="input" id="dP" type="number" inputmode="decimal" value="100"></div>
        <div class="field"><label>折扣（折）</label><input class="input" id="dZ" type="number" inputmode="decimal" value="7.5" step="0.1"></div>
      </div>
      <div class="out" id="dOut"></div>
      <div class="field"><label>反推：现价（元）</label><input class="input" id="dNow" type="number" inputmode="decimal" placeholder="填现价可算出实际折扣"></div>
      <div class="out" id="dOut2"><span class="hint">填现价后自动算折扣</span></div>
    `));

    const P = body.querySelector('#dP'), Z = body.querySelector('#dZ'), NOW = body.querySelector('#dNow');
    const out = body.querySelector('#dOut'), out2 = body.querySelector('#dOut2');

    const calc = () => {
      const p = Number(P.value), z = Number(Z.value);
      if (!p || !z) { out.innerHTML = '<span class="hint">填入原价和折扣</span>'; return; }
      const pay = p * z / 10;
      const save = p - pay;
      out.innerHTML = `
        <div class="big" style="color:#5ac8fa">${fmt(pay)}</div>
        <div class="kv" style="margin-top:8px"><span>省下</span><b style="color:#30d158">${fmt(save)}</b></div>
        <div class="kv"><span>相当于</span><b>${(z * 10).toFixed(0)}% 价格</b></div>`;
    };

    const calcBack = () => {
      const p = Number(P.value), now = Number(NOW.value);
      if (!p || !now) { out2.innerHTML = '<span class="hint">填现价后自动算折扣</span>'; return; }
      const z = now / p * 10;
      out2.innerHTML = `
        <div class="kv"><span>实际折扣</span><b>${(Math.round(z * 100) / 100)} 折</b></div>
        <div class="kv"><span>实际降幅</span><b>${(Math.round((1 - now / p) * 1000) / 10)}%</b></div>`;
    };

    P.addEventListener('input', () => { calc(); calcBack(); });
    Z.addEventListener('input', calc);
    NOW.addEventListener('input', calcBack);
    calc();
  }

  window.TOOLS = [
    { id: 'password', name: '随机密码', tag: '安全', icon: S.key, c: '#0a84ff', render: passw },
    { id: 'wheel', name: '转盘', tag: '决定', icon: S.wheel, c: '#ff375f', render: wheel },
    { id: 'random', name: '随机数', tag: '随手', icon: S.dice, c: '#5e5ce6', render: randomNum },
    { id: 'countdown', name: '日期倒数', tag: '时间', icon: S.calendar, c: '#32ade6', render: countdown },
    { id: 'discount', name: '折扣计算', tag: '购物', icon: S.tag, c: '#ff9f0a', render: discount },
    { id: 'loan', name: '月供计算', tag: '房贷', icon: S.bank, c: '#30d158', render: loan },
    { id: 'timestamp', name: '时间戳', tag: '开发', icon: S.clock, c: '#32ade6', render: timestamp },
    { id: 'base64', name: 'Base64', tag: '编码', icon: S.code, c: '#30d158', render: base64 },
    { id: 'unit', name: '单位换算', tag: '日常', icon: S.ruler, c: '#ff9f0a', render: unit },
    { id: 'color', name: '颜色', tag: '设计', icon: S.palette, c: '#ff375f', render: color },
    { id: 'text', name: '文字统计', tag: '写作', icon: S.text, c: '#bf5af2', render: textStat },
    { id: 'bmi', name: '身体质量', tag: '健康', icon: S.body, c: '#64d2ff', render: bmi },
    { id: 'rmb', name: '金额大写', tag: '开票', icon: S.cash, c: '#ffd60a', render: rmb }
  ];
})();
