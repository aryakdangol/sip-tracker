import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/store';
import { fetchTransactions, clearUploadSuccess } from '../store/slices/transactionSlice';
import Navbar from '../components/Navbar';
import ExcelUpload from '../components/ExcelUpload';
import TransactionForm from '../components/TransactionForm';
import TransactionTable from '../components/TransactionTable';

const Transactions = () => {
  const dispatch = useAppDispatch();
  const { transactions, loading, uploadSuccess } = useAppSelector((state) => state.transactions);
  const [showUploadSuccess, setShowUploadSuccess] = useState<boolean>(false);
  const [fundFilter, setFundFilter] = useState<string>('');

  useEffect(() => {
    // Immediate fetch on mount
    dispatch(fetchTransactions(null));
  }, [dispatch]);

  // Handle filter changes with a slight delay
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (fundFilter.trim()) {
        dispatch(fetchTransactions(fundFilter.trim()));
      } else {
        dispatch(fetchTransactions(null));
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [fundFilter, dispatch]);

  useEffect(() => {
    if (uploadSuccess) {
      setShowUploadSuccess(true);
      setTimeout(() => {
        setShowUploadSuccess(false);
        dispatch(clearUploadSuccess());
      }, 5000);
    }
  }, [uploadSuccess, dispatch]);

  const handleUploadSuccess = () => {
    dispatch(fetchTransactions(fundFilter || null));
  };

  const handleFormSuccess = () => {
    dispatch(fetchTransactions(fundFilter || null));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Transactions</h1>
          <p className="text-gray-600 mt-1">Manage your SIP transactions</p>
        </div>

        {showUploadSuccess && uploadSuccess && (
          <div className="mb-6 p-4 bg-success-50 border border-success-200 text-success-700 rounded-lg">
            {uploadSuccess}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <ExcelUpload onSuccess={handleUploadSuccess} />
          <TransactionForm onSuccess={handleFormSuccess} />
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Transaction History</h2>
            <p className="text-sm text-gray-600 mt-1">
              {transactions.length} transaction{transactions.length !== 1 ? 's' : ''} found
            </p>
          </div>
          
          <div className="w-full md:w-64">
            <input
              type="text"
              placeholder="Search by Fund Name..."
              value={fundFilter}
              onChange={(e) => setFundFilter(e.target.value)}
              className="input text-sm"
            />
          </div>
        </div>

        {loading && transactions.length === 0 ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <TransactionTable transactions={transactions} />
        )}
      </div>
    </div>
  );
};

export default Transactions;
