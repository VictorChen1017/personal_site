// CV 資料檢查與整理。網頁（src/pages/cv）和檢查腳本（scripts/check-data.mjs）共用這一份。
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

export const SECTIONS = {
  education: { zh: '學歷', en: 'Education' },
  research: { zh: '研究經歷', en: 'Research' },
  work: { zh: '工作經歷', en: 'Experience' },
  programs: { zh: '學術交流、計畫參與', en: 'Programs' },
  competitions: { zh: '競賽經歷', en: 'Competitions' },
  awards: { zh: '獎學金', en: 'Awards' },
  skills: { zh: '技能', en: 'Skills' },
  activities: { zh: '社團與活動', en: 'Leadership & Activities' },
};
const ORDER = Object.keys(SECTIONS);
const YM = /^\d{4}-(0[1-9]|1[0-2])$/;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function loadCv(path = new URL('data/cv.yaml', `file://${process.cwd()}/`)) {
  return parse(readFileSync(path, 'utf8'));
}

/** 回傳錯誤訊息陣列；空陣列代表通過。 */
export function checkCv(cv) {
  const errors = [];
  if (!cv || !Array.isArray(cv.entries)) return ['data/cv.yaml：最上層要有 entries: 清單'];
  const ids = new Set();
  const allowed = new Set(['id', 'section', 'title', 'start', 'end', 'dates', 'bullets', 'show', 'source']);
  cv.entries.forEach((e, i) => {
    const where = `data/cv.yaml 第 ${i + 1} 筆（id: ${e?.id ?? '沒有 id'}）`;
    if (!e.id) errors.push(`${where}：缺 id`);
    else if (ids.has(e.id)) errors.push(`${where}：id 重複`);
    ids.add(e.id);
    for (const k of Object.keys(e)) if (!allowed.has(k)) errors.push(`${where}：不認得的欄位「${k}」`);
    if (!SECTIONS[e.section]) errors.push(`${where}：section「${e.section}」不在允許清單（${ORDER.join(' / ')}）`);
    if (!e.title || typeof e.title.zh !== 'string' || !e.title.zh) errors.push(`${where}：title.zh 必填`);
    if (e.title && e.title.en !== undefined && typeof e.title.en !== 'string') errors.push(`${where}：title.en 要是文字（可以空白）`);
    if (typeof e.show !== 'boolean') errors.push(`${where}：show 要寫 true 或 false`);
    const ym = (v, f) => { if (!YM.test(String(v))) errors.push(`${where}：${f}「${v}」要寫成 YYYY-MM`); };
    if (e.start !== undefined) ym(e.start, 'start');
    if (e.end !== undefined && e.end !== 'present') ym(e.end, 'end');
    if (e.end !== undefined && e.start === undefined) errors.push(`${where}：有 end 就要有 start`);
    if (e.start && e.end && e.end !== 'present' && String(e.end) < String(e.start)) errors.push(`${where}：end 比 start 早`);
    if (e.dates !== undefined) {
      if (!Array.isArray(e.dates)) errors.push(`${where}：dates 要是清單`);
      else e.dates.forEach((d) => ym(d, 'dates'));
      if (e.start !== undefined) errors.push(`${where}：start 和 dates 只能擇一`);
    }
    (e.bullets ?? []).forEach((b, j) => {
      if (!b || typeof b.zh !== 'string') errors.push(`${where} 說明第 ${j + 1} 項：要有 zh`);
      if (b && b.show !== undefined && typeof b.show !== 'boolean') errors.push(`${where} 說明第 ${j + 1} 項：show 要寫 true 或 false`);
    });
  });
  return errors;
}

function fmt(ym, lang) {
  if (ym === 'present') return lang === 'zh' ? '迄今' : 'Present';
  const [y, m] = String(ym).split('-');
  return lang === 'zh' ? `${y}.${m}` : `${MONTHS[Number(m) - 1]} ${y}`;
}

export function timeText(e, lang) {
  if (e.dates) return e.dates.map((d) => fmt(d, lang)).join(lang === 'zh' ? '、' : ', ');
  if (!e.start) return '';
  if (e.end === undefined) return fmt(e.start, lang);
  return `${fmt(e.start, lang)} – ${fmt(e.end, lang)}`;
}

/** 依語言整理成要顯示的區塊。show:false 與（英文版）en 空白的條目、說明都略過。 */
export function cvView(cv, lang) {
  const visible = cv.entries.filter((e) => e.show && (e.title[lang] ?? '').trim());
  return ORDER.map((key) => ({
    key,
    title: SECTIONS[key][lang],
    items: visible
      .filter((e) => e.section === key)
      .map((e) => ({
        id: e.id,
        title: e.title[lang],
        time: timeText(e, lang),
        bullets: (e.bullets ?? [])
          .filter((b) => b.show !== false && (b[lang] ?? '').trim())
          .map((b) => b[lang]),
      })),
  })).filter((s) => s.items.length);
}
