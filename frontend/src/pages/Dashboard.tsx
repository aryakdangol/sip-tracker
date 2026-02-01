import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/store';
import { fetchPortfolioAnalytics } from '../store/slices/portfolioSlice';
import Navbar from '../components/Navbar';
import PortfolioMetrics from '../components/PortfolioMetrics';
import HistoricalChart from '../components/HistoricalChart';
import NavUpdate from '../components/NavUpdate';

const Dashboard = () => {
  const dispatch = useAppDispatch();
  const { metrics, fundSummaries, historicalData, loading } = useAppSelector((state) => state.portfolio);

  useEffect(() => {
    dispatch(fetchPortfolioAnalytics());
  }, [dispatch]);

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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Portfolio Dashboard</h1>
          <p className="text-gray-600 mt-1">Track your SIP investments and performance</p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <>
            <PortfolioMetrics metrics={metrics} />
            <NavUpdate />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <HistoricalChart data={historicalData} />

              <div className="card">
                <h3 className="text-lg font-semibold mb-4">Fund-wise Summary</h3>
                {fundSummaries && fundSummaries.length > 0 ? (
                  <div className="space-y-3">
                    {fundSummaries.map((fund, index) => {
                      const isPositive = parseFloat(fund.gain.toString()) >= 0;
                      return (
                        <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold text-gray-900">{fund.fund_name}</h4>
                            <span className={`text-sm font-medium ${isPositive ? 'text-success-600' : 'text-danger-600'}`}>
                              {formatPercentage(fund.return_percentage)}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <p className="text-gray-600">Units</p>
                              <p className="font-medium">{parseFloat(fund.total_units.toString()).toFixed(4)}</p>
                            </div>
                            <div>
                              <p className="text-gray-600">Invested</p>
                              <p className="font-medium">{formatCurrency(fund.total_invested)}</p>
                            </div>
                            <div>
                              <p className="text-gray-600">Current Value</p>
                              <p className="font-medium">{formatCurrency(fund.current_value)}</p>
                            </div>
                            <div>
                              <p className="text-gray-600">Gain/Loss</p>
                              <p className={`font-medium ${isPositive ? 'text-success-600' : 'text-danger-600'}`}>
                                {formatCurrency(fund.gain)}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No fund data available</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
