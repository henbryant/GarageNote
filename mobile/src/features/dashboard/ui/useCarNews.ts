import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type CarNewsArticle, type CarNewsThumbnail, fetchCarNews, fetchCarNewsThumbnails } from '../data/carNews';

const pageSize = 8;
const refreshInterval = 5 * 60 * 1000;
const requestTimeout = 8_000;

export const useCarNews = () => {
  const [articles, setArticles] = useState<CarNewsArticle[]>([]);
  const [thumbnails, setThumbnails] = useState<ReadonlyMap<string, CarNewsThumbnail>>(() => new Map());
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const pendingRequest = useRef<{ controller: AbortController; fetchingFeed: boolean } | null>(null);
  const lastAttempt = useRef(0);

  const refresh = useCallback(async () => {
    if (pendingRequest.current?.fetchingFeed) return;
    pendingRequest.current?.controller.abort();
    const controller = new AbortController();
    const request = { controller, fetchingFeed: true };
    pendingRequest.current = request;
    lastAttempt.current = Date.now();
    setStatus('loading');
    const timeout = setTimeout(() => controller.abort(), requestTimeout);
    const loadThumbnails = fetchCarNewsThumbnails(controller.signal).then((images) => {
      if (pendingRequest.current === request) setThumbnails(images);
    }).catch(() => {});

    try {
      const latest = await fetchCarNews(controller.signal);
      if (pendingRequest.current === request) {
        setArticles(latest);
        setStatus('ready');
      }
    } catch {
      if (pendingRequest.current === request) setStatus('error');
      controller.abort();
    } finally {
      request.fetchingFeed = false;
      await loadThumbnails;
      clearTimeout(timeout);
      if (pendingRequest.current === request) pendingRequest.current = null;
    }
  }, []);

  useEffect(() => () => {
    const request = pendingRequest.current;
    pendingRequest.current = null;
    lastAttempt.current = 0;
    request?.controller.abort();
  }, []);

  useFocusEffect(useCallback(() => {
    if (Date.now() - lastAttempt.current >= refreshInterval) void refresh();
  }, [refresh]));

  return {
    articles: articles.slice(0, visibleCount),
    thumbnails,
    hasMore: visibleCount < articles.length,
    status,
    refresh,
    loadMore: () => {
      if (visibleCount < articles.length) setVisibleCount((count) => Math.min(count + pageSize, articles.length));
    },
  };
};
