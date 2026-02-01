import axiosInstance from './axios';
import { FundPriceCreate, FundPriceResponse, FundPriceUpdate } from '../types';

export const fundApi = {
  getPrices: async (): Promise<FundPriceResponse[]> => {
    const response = await axiosInstance.get('/funds/prices');
    return response.data;
  },

  updateOrCreatePrice: async (priceData: FundPriceCreate): Promise<FundPriceResponse> => {
    const response = await axiosInstance.post('/funds/prices', priceData);
    return response.data;
  },

  updatePrice: async (fundName: string, priceUpdate: FundPriceUpdate): Promise<FundPriceResponse> => {
    const response = await axiosInstance.patch(`/funds/prices/${encodeURIComponent(fundName)}`, priceUpdate);
    return response.data;
  },
};
