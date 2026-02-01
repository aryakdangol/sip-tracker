import { PortfolioMetrics as PortfolioMetricsType } from '../types';

interface PortfolioMetricsProps {
  metrics: PortfolioMetricsType | null;
}

const PortfolioMetrics = ({ metrics }: PortfolioMetricsProps) => {
  if (!metrics) return null;

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-NP', {
      style: 'currency',
      currency: 'NPR',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const formatPercentage = (value: number): string => {
    return `${parseFloat(value.toString()).toFixed(2)}%`;
  };

  const isPositive = parseFloat(metrics.total_gain.toString()) >= 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div className="metric-card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">Total Invested</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(metrics.total_invested)}
            </p>
          </div>
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-2xl">💰</span>
          </div>
        </div>
      </div>

      <div className="metric-card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">Current Value</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(metrics.current_value)}
            </p>
          </div>
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-2xl">📈</span>
          </div>
        </div>
      </div>

      <div className="metric-card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">Total Gain/Loss</p>
            <p className={`text-2xl font-bold ${isPositive ? 'text-success-600' : 'text-danger-600'}`}>
              {formatCurrency(metrics.total_gain)}
            </p>
          </div>
          <div className={`w-12 h-12 ${isPositive ? 'bg-success-100' : 'bg-danger-100'} rounded-full flex items-center justify-center`}>
            <span className="text-2xl">{isPositive ? '📊' : '📉'}</span>
          </div>
        </div>
      </div>

      <div className="metric-card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">Return %</p>
            <p className={`text-2xl font-bold ${isPositive ? 'text-success-600' : 'text-danger-600'}`}>
              {formatPercentage(metrics.return_percentage)}
            </p>
          </div>
          <div className={`w-12 h-12 ${isPositive ? 'bg-success-100' : 'bg-danger-100'} rounded-full flex items-center justify-center`}>
            <span className="text-2xl">{isPositive ? '✅' : '⚠️'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioMetrics;
