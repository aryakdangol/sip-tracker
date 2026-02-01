import { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/store';
import { fetchFundPrices, updateFundPrice } from '../store/slices/fundSlice';
import { fetchPortfolioAnalytics } from '../store/slices/portfolioSlice';

const NavUpdate = () => {
  const dispatch = useAppDispatch();
  const { prices } = useAppSelector((state) => state.funds);
  const { fundSummaries } = useAppSelector((state) => state.portfolio);
  
  const [editPrices, setEditPrices] = useState<Record<string, string>>({});
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    dispatch(fetchFundPrices());
  }, [dispatch]);

  // Initialize edit prices from summaries or existing prices
  useEffect(() => {
    const initial: Record<string, string> = {};
    fundSummaries.forEach(fund => {
      const existing = prices.find(p => p.fund_name === fund.fund_name);
      initial[fund.fund_name] = existing ? existing.current_nav.toString() : '';
    });
    setEditPrices(initial);
  }, [fundSummaries, prices]);

  const handlePriceChange = (fundName: string, value: string) => {
    setEditPrices(prev => ({ ...prev, [fundName]: value }));
  };

  const handleUpdate = async (fundName: string) => {
    const price = parseFloat(editPrices[fundName]);
    if (isNaN(price)) return;

    await dispatch(updateFundPrice({ fund_name: fundName, current_nav: price }));
    dispatch(fetchPortfolioAnalytics());
  };

  if (fundSummaries.length === 0) return null;

  return (
    <div className="card mb-8">
      <div className="flex justify-between items-center cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
        <h3 className="text-lg font-semibold">Update Current NAVs</h3>
        <button className="text-primary-600 font-medium">
          {isExpanded ? 'Collapse' : 'Expand'}
        </button>
      </div>
      
      {isExpanded && (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-gray-600">
            Enter the latest daily NAV for your funds to see accurate portfolio value and P/L.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {fundSummaries.map((fund) => (
              <div key={fund.fund_name} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1 truncate" title={fund.fund_name}>
                  {fund.fund_name}
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.0001"
                    placeholder="Current NAV"
                    className="input text-sm py-1 h-9"
                    value={editPrices[fund.fund_name] || ''}
                    onChange={(e) => handlePriceChange(fund.fund_name, e.target.value)}
                  />
                  <button
                    onClick={() => handleUpdate(fund.fund_name)}
                    className="btn btn-primary px-3 py-1 text-sm h-9"
                  >
                    Set
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NavUpdate;
