// 把 app.css / tools.js / updater.js / app.js 内联进单文件 index.html
// 首屏只需要一次网络请求，弱网下打开明显更快
import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

const version = JSON.parse(read('version.json'));
const tpl = read('index.template.html');

const parts = {
  __VERSION__: version.version,
  __BUILD__: version.build,
  __META__: JSON.stringify({
    version: version.version,
    build: version.build,
    notes: version.notes || [],
    changelog: version.changelog || []
  }),
  __CSS__: read('app.css') + '\n' + read('splash-art.css'),
  __TOOLS__: read('tools.js'),
  __UPDATER__: read('updater.js'),
  __APP__: read('app.js')
};

let out = tpl;
for (const [k, v] of Object.entries(parts)) {
  out = out.split(k).join(v);
}

fs.writeFileSync(path.join(root, 'index.html'), out, 'utf8');
console.log('index.html ' + Buffer.byteLength(out) + ' bytes, version ' + version.version + ' build ' + version.build);
