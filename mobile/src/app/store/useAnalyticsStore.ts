import { create } from 'zustand';
import { MonthlySummary } from '../../features/analytics/domain/types';
import { getMonthlySeries, getMonthlySummary } from '../../features/analytics/usecases/analyticsUseCases';

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

type AnalyticsState = {
  summary: MonthlySummary | null;
  series: MonthlySummary[];
  summaryStatus: LoadStatus;
  seriesStatus: LoadStatus;
  loadSummary: (month: string) => Promise<void>;
  loadSeries: (range: { from: string; to: string }) => Promise<void>;
};

export const useAnalyticsStore = create<AnalyticsState>((set) => {
  let summaryRequest = 0;
  let seriesRequest = 0;

  return {
    summary: null,
    series: [],
    summaryStatus: 'idle',
    seriesStatus: 'idle',
    loadSummary: async (month) => {
      const request = ++summaryRequest;
      set({ summaryStatus: 'loading' });
      try {
        const summary = await getMonthlySummary(month);
        if (request === summaryRequest) set({ summary, summaryStatus: 'ready' });
      } catch (error) {
        console.error('Failed to load monthly cost:', error);
        if (request === summaryRequest) set({ summaryStatus: 'error' });
      }
    },
    loadSeries: async (range) => {
      const request = ++seriesRequest;
      set({ seriesStatus: 'loading' });
      try {
        const series = await getMonthlySeries(range);
        if (request === seriesRequest) set({ series, seriesStatus: 'ready' });
      } catch (error) {
        console.error('Failed to load monthly cost history:', error);
        if (request === seriesRequest) set({ seriesStatus: 'error' });
      }
    },
  };
});
