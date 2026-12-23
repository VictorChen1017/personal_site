// 共用小工具：讀 data/site.yaml、組網址、日期格式。
// 資料檔一律從專案根目錄讀（npm 指令都在根目錄跑）。
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

export const site = parse(readFileSync(new URL('data/site.yaml', `file://${process.cwd()}/`), 'utf8'));

/** 把站內路徑加上 base，例如 u('/cv/')。換 repo 名稱時不用改每個連結。 */
export const u = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`;

const pad = (n: number) => String(n).padStart(2, '0');
export const ymd = (d: Date) => `${d.getUTCFullYear()}.${pad(d.getUTCMonth() + 1)}.${pad(d.getUTCDate())}`;
export const ym = (d: Date) => `${d.getUTCFullYear()}.${pad(d.getUTCMonth() + 1)}`;
export const ymStr = (s: string | null) => (s ? s.replace('-', '.') : '');

/** 只取某個入口（pro / lab）且不是草稿的內容，新到舊排好。 */
export function forSite<T extends { data: { sites?: string[]; draft?: boolean; date: Date } }>(
  entries: T[],
  which: 'pro' | 'lab',
): T[] {
  return entries
    .filter((e) => !e.data.draft && (e.data.sites ?? []).includes(which))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
