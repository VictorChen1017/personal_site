// 開發日誌：掛在專案底下，sites 省略時跟隨所屬專案。
import { getCollection, type CollectionEntry } from 'astro:content';

export async function devlogsFor(which: 'pro' | 'lab') {
  const projects = await getCollection('projects');
  const logs = await getCollection('devlogs');
  return logs
    .map((log) => {
      const projectId = log.id.split('/')[0];
      const project = projects.find((p) => p.id === projectId);
      const sites = log.data.sites ?? project?.data.sites ?? [];
      return { log, project, projectId, slug: log.id.split('/')[1], sites };
    })
    .filter((x) => x.project && !x.project.data.draft && !x.log.data.draft && x.sites.includes(which))
    .sort((a, b) => b.log.data.date.getTime() - a.log.data.date.getTime()) as {
    log: CollectionEntry<'devlogs'>;
    project: CollectionEntry<'projects'>;
    projectId: string;
    slug: string;
    sites: string[];
  }[];
}
