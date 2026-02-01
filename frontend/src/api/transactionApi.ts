import axios from './axios';
import { Transaction, TransactionCreate, ExcelUploadResponse } from '../types';

export const transactionApi = {
  getAll: async (fundName: string | null = null): Promise<Transaction[]> => {
    const params = fundName ? { fund_name: fundName } : {};
    const response = await axios.get<Transaction[]>('/transactions', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Transaction> => {
    const response = await axios.get<Transaction>(`/transactions/${id}`);
    return response.data;
  },

  create: async (transactionData: TransactionCreate): Promise<Transaction> => {
    const response = await axios.post<Transaction>('/transactions', transactionData);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await axios.delete(`/transactions/${id}`);
  },

  uploadExcel: async (file: File, fundName: string | null = null): Promise<ExcelUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    if (fundName) {
      formData.append('fund_name', fundName);
    }

    const response = await axios.post<ExcelUploadResponse>('/transactions/upload-excel', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
