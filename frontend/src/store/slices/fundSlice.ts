import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { fundApi } from '../../api/fundApi';
import { FundPriceCreate, FundPriceResponse, FundState } from '../../types';

// Async thunks
export const fetchFundPrices = createAsyncThunk<
  FundPriceResponse[],
  void,
  { rejectValue: string }
>(
  'funds/fetchPrices',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fundApi.getPrices();
      return data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch fund prices');
    }
  }
);

export const updateFundPrice = createAsyncThunk<
  FundPriceResponse,
  FundPriceCreate,
  { rejectValue: string }
>(
  'funds/updatePrice',
  async (priceData, { rejectWithValue }) => {
    try {
      const data = await fundApi.updateOrCreatePrice(priceData);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to update fund price');
    }
  }
);

const initialState: FundState = {
  prices: [],
  loading: false,
  error: null,
};

const fundSlice = createSlice({
  name: 'funds',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFundPrices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFundPrices.fulfilled, (state, action: PayloadAction<FundPriceResponse[]>) => {
        state.loading = false;
        state.prices = action.payload;
      })
      .addCase(fetchFundPrices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch fund prices';
      })
      .addCase(updateFundPrice.fulfilled, (state, action: PayloadAction<FundPriceResponse>) => {
        const index = state.prices.findIndex(p => p.fund_name === action.payload.fund_name);
        if (index !== -1) {
          state.prices[index] = action.payload;
        } else {
          state.prices.push(action.payload);
        }
      });
  },
});

export default fundSlice.reducer;
