// Search data for the "搜尋內文" box: title + plain text of every post in the
// categories listed in siteConfig.searchCategories. Built with the site, so new
// posts from the CMS are searchable after the next deploy.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { siteConfig } from '../site.config';
import { markdownToPlainText } from '../lib/plain-text';

export const GET: APIRoute = async () => {
  const wanted = new Set<string>(siteConfig.searchCategories);
  const posts = await getCollection('blog', ({ data }) => !data.draft && wanted.has(data.category));
  const index = posts
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
    .map((post) => ({
      id: post.id,
      category: post.data.category,
      title: post.data.title,
      text: markdownToPlainText(post.body ?? ''),
    }));
  return new Response(JSON.stringify(index), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
