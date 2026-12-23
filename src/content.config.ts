// 六種發文格式的欄位規格（CV 條目在 data/cv.yaml，由 src/lib/cv.mjs 檢查）。
// 欄位寫錯、漏填必填欄、多寫了不認得的欄位，建置都會失敗，錯誤訊息會指出檔案與欄位。
// 欄位說明與範例見 AGENTS.md。
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const YM = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, '月份要寫成 YYYY-MM，例如 2026-06');
const sites = z
  .array(z.enum(['pro', 'lab']))
  .min(1, 'sites 至少要有 pro 或 lab 其中一個');

// 一篇一個資料夾：content/<類型>/<slug>/index.md，資料夾名稱就是網址。
// 以 _ 開頭的資料夾是草稿區，不讀也不檢查。
const folderIndex = (base: string) =>
  glob({
    base,
    pattern: ['*/index.md', '!_*/**'],
    generateId: ({ entry }) => entry.split('/')[0],
  });

// 前五種共用的欄位
const common = (image: any) => ({
  title: z.string().min(1, 'title 不能空白'),
  date: z.coerce.date(),
  summary: z.string().min(1, 'summary 不能空白'),
  sites,
  tags: z.array(z.string()).optional(),
  cover: image().optional(),
  draft: z.boolean().default(false),
});

const projects = defineCollection({
  loader: folderIndex('./content/projects'),
  schema: ({ image }) =>
    z.strictObject({
      ...common(image),
      status: z.enum(['進行中', '完成', '暫停']),
      period: z.strictObject({ start: YM, end: YM.nullable().default(null) }),
      role: z.string().min(1),
      stack: z.array(z.string()).default([]),
      links: z
        .strictObject({
          demo: z.url().optional(),
          github: z.url().optional(),
        })
        .default({}),
      featured: z.boolean().default(false),
    }),
});

// 開發日誌：content/projects/<專案>/log/<日期>.md，所屬專案由資料夾決定
const devlogs = defineCollection({
  loader: glob({
    base: './content/projects',
    pattern: ['*/log/*.md', '!_*/**'],
    generateId: ({ entry }) => {
      const [project, , file] = entry.split('/');
      return `${project}/${file.replace(/\.md$/, '')}`;
    },
  }),
  schema: z.strictObject({
    title: z.string().min(1, 'title 不能空白'),
    date: z.coerce.date(),
    version: z.string().optional(),
    sites: sites.optional(), // 省略時跟隨所屬專案
    draft: z.boolean().default(false),
  }),
});

const writing = defineCollection({
  loader: folderIndex('./content/writing'),
  schema: ({ image }) =>
    z.strictObject({
      ...common(image),
      updated: z.coerce.date().optional(),
    }),
});

const research = defineCollection({
  loader: folderIndex('./content/research'),
  schema: ({ image }) =>
    z.strictObject({
      ...common(image),
      kind: z.enum(['碩士論文', '海報', '研討會', '報告']),
      status: z.enum(['撰寫中', '已發表']),
      authors: z.array(z.string()).min(1),
      venue: z.string().optional(),
      files: z.strictObject({ poster: z.string().optional() }).optional(),
    }),
});

const maps = defineCollection({
  loader: folderIndex('./content/maps'),
  schema: ({ image }) =>
    z.strictObject({
      ...common(image),
      image: image(),
      tools: z.array(z.string()).default([]),
      data_sources: z.array(z.string()).default([]),
      interactive: z.url().optional(),
    }),
});

export const collections = { projects, devlogs, writing, research, maps };
