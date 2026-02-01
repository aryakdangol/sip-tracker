// User types
export interface User {
  id: string;
  email: string;
  username: string;
  created_at: string;
}

export interface UserCreate {
  email: string;
  username: string;
  password: string;
}

export interface UserLogin {
  username: string;
  password: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

// Transaction types
export interface Transaction {
  id: string;
  user_id: string;
  fund_name: string;
  date: string;
  amount: number;
  nav: number;
  units: number;
  source: 'manual' | 'excel';
  status: string;
  created_at: string;
}

export interface TransactionCreate {
  fund_name: string;
  date: string;
  amount: number;
  nav: number;
  units?: number;
  status?: string;
}

export interface ExcelUploadResponse {
  message: string;
  transactions_created: number;
  transactions: Transaction[];
}

// Future SIP types
export interface FutureSip {
  id: string;
  user_id: string;
  fund_name: string;
  planned_date: string;
  planned_amount: number;
}

export interface FutureSipCreate {
  fund_name: string;
  planned_date: string;
  planned_amount: number;
}

// Portfolio types
export interface PortfolioMetrics {
  total_invested: number;
  current_value: number;
  total_gain: number;
  return_percentage: number;
}

export interface FundSummary {
  fund_name: string;
  total_units: number;
  total_invested: number;
  current_value: number;
  gain: number;
  return_percentage: number;
}

export interface HistoricalDataPoint {
  date: string;
  portfolio_value: number;
}

export interface PortfolioAnalytics {
  metrics: PortfolioMetrics;
  fund_summaries: FundSummary[];
  historical_data: HistoricalDataPoint[];
}

// Redux state types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface TransactionState {
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  uploadSuccess: string | null;
}

export interface PortfolioState {
  metrics: PortfolioMetrics | null;
  fundSummaries: FundSummary[];
  historicalData: HistoricalDataPoint[];
  loading: boolean;
  error: string | null;
}

export interface RootState {
  auth: AuthState;
  transactions: TransactionState;
  portfolio: PortfolioState;
  funds: FundState;
}

// Fund Price types
export interface FundPriceBase {
  fund_name: string;
  current_nav: number;
}

export interface FundPriceCreate extends FundPriceBase {}

export interface FundPriceUpdate {
  current_nav: number;
}

export interface FundPriceResponse extends FundPriceBase {
  id: string;
  user_id: string;
  last_updated: string;
}

export interface FundState {
  prices: FundPriceResponse[];
  loading: boolean;
  error: string | null;
}
