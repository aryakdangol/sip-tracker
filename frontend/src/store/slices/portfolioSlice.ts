import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { portfolioApi } from '../../api/portfolioApi';
import { PortfolioState, PortfolioAnalytics } from '../../types';

// Async thunks
export const fetchPortfolioAnalytics = createAsyncThunk<
  PortfolioAnalytics,
  void,
  { rejectValue: string }
>(
  'portfolio/fetchAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      const data = await portfolioApi.getAnalytics();
      return data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch portfolio data');
    }
  }
);

const initialState: PortfolioState = {
  metrics: null,
  fundSummaries: [],
  historicalData: [],
  loading: false,
  error: null,
};

const portfolioSlice = createSlice({
  name: 'portfolio',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPortfolioAnalytics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPortfolioAnalytics.fulfilled, (state, action: PayloadAction<PortfolioAnalytics>) => {
        state.loading = false;
        state.metrics = action.payload.metrics;
        state.fundSummaries = action.payload.fund_summaries;
        state.historicalData = action.payload.historical_data;
      })
      .addCase(fetchPortfolioAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch portfolio data';
      });
  },
});

export const { clearError } = portfolioSlice.actions;
export default portfolioSlice.reducer;
