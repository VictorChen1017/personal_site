// 建置前的資料檢查：data/cv.yaml 與 data/music.yaml。
// 六種 md 格式的欄位由 Astro 在建置時檢查（src/content.config.ts）。
import { loadCv, checkCv } from '../src/lib/cv.mjs';
import { loadMusic, checkMusic } from '../src/lib/music.mjs';

let failed = false;
for (const [label, run] of [
  ['data/cv.yaml', () => checkCv(loadCv())],
  ['data/music.yaml', () => checkMusic(loadMusic())],
]) {
  let errors;
  try { errors = run(); } catch (e) { errors = [`讀檔失敗：${e.message}`]; }
  if (errors.length) {
    failed = true;
    console.error(`✗ ${label}`);
    for (const m of errors) console.error(`  - ${m}`);
  } else console.log(`✓ ${label}`);
}
process.exit(failed ? 1 : 0);
