// 「代表那個時代的音樂」資料檢查。建置時（src/pages/lab/music.astro）和 scripts/check-data.mjs 共用。
// 格式（Victor 12-20 同意）：一個時期一段（from／to），底下 songs 可放多首；時期之間可以重疊。
// 檢查只看：格式、to 不早於 from、上新下舊（from 由新到舊排）。
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

const YM = /^\d{4}-(0[1-9]|1[0-2])$/;
export const LINKS = {
  youtube: { label: 'YouTube', hosts: /(^|\.)(youtube\.com|youtu\.be)$/ },
  spotify: { label: 'Spotify', hosts: /^open\.spotify\.com$/ },
  bilibili: { label: 'bilibili', hosts: /(^|\.)(bilibili\.com|b23\.tv)$/ },
};
// 顯示的欄位：title、artist、source、連結。note／confidence／handwritten／candidates 是維護用的備註，不上網頁。
const SONG_FIELDS = new Set(['title', 'artist', 'source', 'youtube', 'spotify', 'bilibili', 'note', 'confidence', 'handwritten', 'candidates']);
const PERIOD_FIELDS = new Set(['from', 'to', 'note', 'songs']);

export function loadMusic(path = new URL('data/music.yaml', `file://${process.cwd()}/`)) {
  return parse(readFileSync(path, 'utf8')) ?? [];
}

export const fmtYM = (s) => (s ? String(s).replace('-', '.') : '現在');
/** 時期的顯示文字：起迄同一個月只寫一次（2018.03），否則「2018.03 – 2018.05」。 */
export const fmtRange = (from, to) => (to != null && String(from) === String(to) ? fmtYM(from) : `${fmtYM(from)} – ${fmtYM(to)}`);

/** 連結拿掉分享追蹤參數（例如 ?si=），只留歌曲本身。 */
export function cleanLink(url) {
  try {
    const u = new URL(url);
    u.searchParams.delete('si');
    return u.toString();
  } catch { return url; }
}

/** 回傳錯誤訊息陣列；空陣列代表通過。 */
export function checkMusic(list) {
  const errors = [];
  if (!Array.isArray(list)) return ['data/music.yaml：要是一個時期一段的清單（每段以 - 開頭）'];
  const pname = (p, i) => `第 ${i + 1} 個時期（${fmtYM(p?.from)} – ${fmtYM(p?.to)}）`;
  list.forEach((p, i) => {
    const where = pname(p, i);
    for (const k of Object.keys(p ?? {})) if (!PERIOD_FIELDS.has(k)) errors.push(`${where}：不認得的欄位「${k}」`);
    if (!YM.test(String(p?.from ?? ''))) errors.push(`${where}：from「${p?.from ?? ''}」要寫成 YYYY-MM`);
    if (p?.to != null && !YM.test(String(p.to))) errors.push(`${where}：to「${p.to}」要寫成 YYYY-MM，或留空代表到現在`);
    if (p?.to != null && String(p.to) < String(p.from)) errors.push(`${where}：結束月份比開始早`);
    if (!Array.isArray(p?.songs) || p.songs.length === 0) { errors.push(`${where}：songs 至少要有一首`); return; }
    p.songs.forEach((s, j) => {
      const sw = `${where} 第 ${j + 1} 首「${s?.title ?? '沒有歌名'}」`;
      for (const k of Object.keys(s ?? {})) if (!SONG_FIELDS.has(k)) errors.push(`${sw}：不認得的欄位「${k}」`);
      if (!s?.title) errors.push(`${sw}：缺 title`);
      if (!s?.artist) errors.push(`${sw}：缺 artist`);
      for (const [k, { hosts }] of Object.entries(LINKS)) {
        if (s?.[k] == null || s[k] === '') continue;
        let host = '';
        try { const u = new URL(String(s[k])); if (u.protocol === 'https:') host = u.hostname; } catch {}
        if (!host) errors.push(`${sw}：${k} 要是 https:// 開頭的網址`);
        else if (!hosts.test(host)) errors.push(`${sw}：${k} 的網址不是 ${k} 的網站（${host}）`);
      }
    });
  });
  if (errors.length) return errors;
  for (let i = 0; i + 1 < list.length; i++) {
    if (String(list[i + 1].from) > String(list[i].from)) {
      errors.push(`${pname(list[i], i)} 和 ${pname(list[i + 1], i + 1)}：順序顛倒，下面那個時期比較新（上面要新、下面要舊）`);
    }
  }
  return errors;
}
