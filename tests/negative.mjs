// 反向測試：故意把資料寫錯，確認檢查真的會擋下來，而且錯誤訊息指出檔案與欄位。
// 在暫存資料夾複製一份網站來改，不會動到真正的內容。執行：npm run test:negative
import { cpSync, mkdtempSync, rmSync, symlinkSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = resolve('.');
const cases = [
  {
    name: '專案缺 title → 建置失敗並指出檔案與欄位',
    file: 'content/projects/taiwan-travel-passport/index.md',
    edit: (s) => s.replace(/^title: .*\n/m, ''),
    cmd: ['npx', 'astro', 'build'],
    expect: [/taiwan-travel-passport/, /title/],
  },
  {
    name: '欄位名稱拼錯（sumary）→ 建置失敗',
    file: 'content/writing/example-writing/index.md',
    edit: (s) => s.replace(/^summary:/m, 'sumary:'),
    cmd: ['npx', 'astro', 'build'],
    expect: [/example-writing/, /sumary|summary/],
  },
  {
    name: '地圖作品缺主圖檔 → 建置失敗',
    file: 'content/maps/example-map/index.md',
    edit: (s) => s.replace('image: ./map.png', 'image: ./不存在.png'),
    cmd: ['npx', 'astro', 'build'],
    expect: [/不存在\.png/],
  },
  {
    name: '音樂時期順序顛倒 → 檢查失敗並指出哪兩個時期',
    file: 'data/music.yaml',
    edit: (s) => s.replace(/- from: "\d{4}-\d{2}"/, '- from: "2000-01"'),
    cmd: ['node', 'scripts/check-data.mjs'],
    expect: [/順序顛倒/, /第 1 個時期/, /第 2 個時期/],
  },
  {
    name: '音樂結束月份比開始早 → 檢查失敗',
    file: 'data/music.yaml',
    edit: (s) => s.replace(/\n  to: "\d{4}-\d{2}"/, '\n  to: "1999-01"'),
    cmd: ['node', 'scripts/check-data.mjs'],
    expect: [/結束月份比開始早/],
  },
  {
    name: '音樂連結填錯網站 → 檢查失敗',
    file: 'data/music.yaml',
    edit: (s) => s.replace('spotify: "https://open.spotify.com', 'spotify: "https://example.com'),
    cmd: ['node', 'scripts/check-data.mjs'],
    expect: [/不是 spotify 的網站/],
  },
  {
    name: 'CV 日期格式錯 → 檢查失敗並指出 id',
    file: 'data/cv.yaml',
    edit: (s) => s.replace('start: 2025-09', 'start: 2025/09'),
    cmd: ['node', 'scripts/check-data.mjs'],
    expect: [/ntu-ms/, /YYYY-MM/],
  },
];

let failed = 0;
for (const c of cases) {
  const dir = mkdtempSync(join(tmpdir(), 'site-neg-'));
  try {
    cpSync(ROOT, dir, { recursive: true, filter: (src) => !/node_modules|[\\/]dist|[\\/]\.astro|[\\/]\.git$/.test(src.slice(ROOT.length)) });
    symlinkSync(join(ROOT, 'node_modules'), join(dir, 'node_modules'));
    const p = join(dir, c.file);
    const before = readFileSync(p, 'utf8');
    const after = c.edit(before);
    if (after === before) throw new Error('測試沒改到檔案，請更新測試');
    writeFileSync(p, after);
    const r = spawnSync(c.cmd[0], c.cmd.slice(1), { cwd: dir, encoding: 'utf8' });
    const out = `${r.stdout}\n${r.stderr}`;
    const ok = r.status !== 0 && c.expect.every((re) => re.test(out));
    console.log(`${ok ? '✓' : '✗'} ${c.name}`);
    if (!ok) { failed++; console.log(`  結束碼 ${r.status}\n${out.split('\n').slice(-25).join('\n')}`); }
    else {
      const line = out.split('\n').find((l) => c.expect[0].test(l));
      console.log(`    錯誤訊息：${(line ?? '').trim().slice(0, 160)}`);
    }
  } catch (e) {
    failed++; console.log(`✗ ${c.name}：${e.message}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
console.log(failed ? `\n${failed} 項沒過` : '\n全部通過');
process.exit(failed ? 1 : 0);
