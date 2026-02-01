import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { transactionApi } from '../../api/transactionApi';
import {
  TransactionState,
  Transaction,
  TransactionCreate,
  ExcelUploadResponse,
} from '../../types';

interface UploadExcelParams {
  file: File;
  fundName: string | null;
}

// Async thunks
export const fetchTransactions = createAsyncThunk<
  Transaction[],
  string | null,
  { rejectValue: string }
>(
  'transactions/fetchAll',
  async (fundName = null, { rejectWithValue }) => {
    try {
      const data = await transactionApi.getAll(fundName);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch transactions');
    }
  }
);

export const createTransaction = createAsyncThunk<
  Transaction,
  TransactionCreate,
  { rejectValue: string }
>(
  'transactions/create',
  async (transactionData, { rejectWithValue }) => {
    try {
      const data = await transactionApi.create(transactionData);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create transaction');
    }
  }
);

export const deleteTransaction = createAsyncThunk<string, string, { rejectValue: string }>(
  'transactions/delete',
  async (id, { rejectWithValue }) => {
    try {
      await transactionApi.delete(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to delete transaction');
    }
  }
);

export const uploadExcel = createAsyncThunk<
  ExcelUploadResponse,
  UploadExcelParams,
  { rejectValue: string }
>(
  'transactions/uploadExcel',
  async ({ file, fundName }, { rejectWithValue }) => {
    try {
      const data = await transactionApi.uploadExcel(file, fundName);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to upload Excel file');
    }
  }
);

const initialState: TransactionState = {
  transactions: [],
  loading: false,
  error: null,
  uploadSuccess: null,
};

const transactionSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearUploadSuccess: (state) => {
      state.uploadSuccess = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch transactions
      .addCase(fetchTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action: PayloadAction<Transaction[]>) => {
        state.loading = false;
        state.transactions = action.payload;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch transactions';
      })
      // Create transaction
      .addCase(createTransaction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTransaction.fulfilled, (state, action: PayloadAction<Transaction>) => {
        state.loading = false;
        state.transactions.unshift(action.payload);
      })
      .addCase(createTransaction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to create transaction';
      })
      // Delete transaction
      .addCase(deleteTransaction.fulfilled, (state, action: PayloadAction<string>) => {
        state.transactions = state.transactions.filter((t) => t.id !== action.payload);
      })
      // Upload Excel
      .addCase(uploadExcel.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.uploadSuccess = null;
      })
      .addCase(uploadExcel.fulfilled, (state, action: PayloadAction<ExcelUploadResponse>) => {
        state.loading = false;
        state.uploadSuccess = action.payload.message;
        state.transactions = [...action.payload.transactions, ...state.transactions];
      })
      .addCase(uploadExcel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to upload Excel file';
      });
  },
});

export const { clearError, clearUploadSuccess } = transactionSlice.actions;
export default transactionSlice.reducer;
