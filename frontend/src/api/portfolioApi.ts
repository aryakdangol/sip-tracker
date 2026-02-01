import axios from './axios';
import {
  PortfolioMetrics,
  FundSummary,
  HistoricalDataPoint,
  PortfolioAnalytics,
  FutureSip,
  FutureSipCreate,
} from '../types';

export const portfolioApi = {
  getMetrics: async (): Promise<PortfolioMetrics> => {
    const response = await axios.get<PortfolioMetrics>('/portfolio/metrics');
    return response.data;
  },

  getFundSummaries: async (): Promise<FundSummary[]> => {
    const response = await axios.get<FundSummary[]>('/portfolio/fund-summaries');
    return response.data;
  },

  getHistoricalData: async (): Promise<HistoricalDataPoint[]> => {
    const response = await axios.get<HistoricalDataPoint[]>('/portfolio/historical');
    return response.data;
  },

  getAnalytics: async (): Promise<PortfolioAnalytics> => {
    const response = await axios.get<PortfolioAnalytics>('/portfolio/analytics');
    return response.data;
  },
};

export const futureSipApi = {
  getAll: async (): Promise<FutureSip[]> => {
    const response = await axios.get<FutureSip[]>('/future-sips');
    return response.data;
  },

  create: async (sipData: FutureSipCreate): Promise<FutureSip> => {
    const response = await axios.post<FutureSip>('/future-sips', sipData);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await axios.delete(`/future-sips/${id}`);
  },
};
