import axios from './axios';
import { UserCreate, UserLogin, Token } from '../types';

export const authApi = {
  register: async (userData: UserCreate): Promise<Token> => {
    const response = await axios.post<Token>('/auth/register', userData);
    return response.data;
  },

  login: async (credentials: UserLogin): Promise<Token> => {
    const response = await axios.post<Token>('/auth/login', credentials);
    return response.data;
  },

  logout: async (): Promise<{ message: string }> => {
    const response = await axios.post<{ message: string }>('/auth/logout');
    return response.data;
  },
};
