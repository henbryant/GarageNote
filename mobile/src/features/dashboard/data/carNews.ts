import { DOMParser } from '@xmldom/xmldom';

export const carNewsSource = 'Car Watch';
const publisherUrl = 'https://car.watch.impress.co.jp';
const feedUrl = `${publisherUrl}/data/rss/1.0/car/feed.rdf`;
const rssNamespace = 'http://purl.org/rss/1.0/';
const dateNamespace = 'http://purl.org/dc/elements/1.1/';
const rdfNamespace = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#';

export type CarNewsArticle = {
  id: string;
  title: string;
  url: string;
  publishedAt: number;
};

export type CarNewsThumbnail = Readonly<{ uri: string }>;

export const isCarNewsPublisherUrl = (url: string) => (
  url === publisherUrl || (url.startsWith(`${publisherUrl}/`) && !/\s/.test(url))
);
const isCarNewsArticleUrl = (url: string) => isCarNewsPublisherUrl(url) && url.startsWith(`${publisherUrl}/docs/`);
const articleId = (url: string) => url.split(/[?#]/, 1)[0];

export const fetchCarNews = async (signal: AbortSignal): Promise<CarNewsArticle[]> => {
  const response = await fetch(feedUrl, { signal });
  if (!response.ok) throw new Error(`Car Watch RSS responded with ${response.status}`);

  const xml = await response.text();
  if (xml.length > 256_000 || /<!DOCTYPE/i.test(xml)) throw new Error('Unsupported Car Watch RSS document');

  const document = new DOMParser({
    onError: (_level, message) => { throw new Error(message); },
  }).parseFromString(xml, 'application/xml');
  if (document.documentElement?.namespaceURI !== rdfNamespace
    || document.documentElement.localName !== 'RDF'
    || !document.getElementsByTagNameNS(rssNamespace, 'channel').length) {
    throw new Error('Invalid Car Watch RSS document');
  }

  const entries = document.getElementsByTagNameNS(rssNamespace, 'item');
  const articles = new Map<string, CarNewsArticle>();
  for (const entry of Array.from(entries)) {
    const title = entry.getElementsByTagNameNS(rssNamespace, 'title').item(0)?.textContent?.trim();
    const url = entry.getElementsByTagNameNS(rssNamespace, 'link').item(0)?.textContent?.trim();
    const date = entry.getElementsByTagNameNS(dateNamespace, 'date').item(0)?.textContent?.trim();
    const publishedAt = Date.parse(date ?? '');
    if (!title || !url || !isCarNewsArticleUrl(url) || !Number.isFinite(publishedAt)) continue;

    const id = articleId(url);
    if (!articles.has(id)) articles.set(id, { id, title, url, publishedAt });
  }

  if (entries.length && !articles.size) throw new Error('No valid articles in Car Watch RSS');
  return Array.from(articles.values()).sort((a, b) => b.publishedAt - a.publishedAt);
};

export const fetchCarNewsThumbnails = async (signal: AbortSignal): Promise<ReadonlyMap<string, CarNewsThumbnail>> => {
  const response = await fetch(`${publisherUrl}/`, { signal });
  if (!response.ok) throw new Error(`Car Watch index responded with ${response.status}`);

  const html = await response.text();
  const thumbnails = new Map<string, CarNewsThumbnail>();
  // 記事を指すリンクに付いた一覧用画像を使う。
  const linkedImages = /<a\b[^>]*\shref\s*=\s*["']([^"']+)["'][^>]*>\s*<img\b[^>]*\ssrc\s*=\s*["']([^"']+)["']/gi;
  for (const [, href, src] of html.matchAll(linkedImages)) {
    const url = href.startsWith('/docs/') ? `${publisherUrl}${href}` : href;
    if (!isCarNewsArticleUrl(url) || !/^https:\/\/asset\.watch\.impress\.co\.jp\/img\/car\/list\/[\w./-]+$/.test(src)) continue;
    thumbnails.set(articleId(url), { uri: src });
  }
  return thumbnails;
};
