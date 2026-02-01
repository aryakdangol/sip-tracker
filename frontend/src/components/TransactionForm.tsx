import { useState, ChangeEvent, FormEvent } from 'react';
import { useAppDispatch } from '../store/store';
import { createTransaction } from '../store/slices/transactionSlice';

interface TransactionFormProps {
  onSuccess?: () => void;
}

interface FormData {
  fund_name: string;
  date: string;
  amount: string;
  nav: string;
  units: string;
}

const TransactionForm = ({ onSuccess }: TransactionFormProps) => {
  const dispatch = useAppDispatch();
  const [formData, setFormData] = useState<FormData>({
    fund_name: '',
    date: '',
    amount: '',
    nav: '',
    units: '',
  });
  const [loading, setLoading] = useState<boolean>(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const transactionData = {
      fund_name: formData.fund_name,
      date: formData.date,
      amount: parseFloat(formData.amount),
      nav: parseFloat(formData.nav),
      units: formData.units ? parseFloat(formData.units) : undefined,
    };

    const result = await dispatch(createTransaction(transactionData));
    
    if (result.type === 'transactions/create/fulfilled') {
      setFormData({
        fund_name: '',
        date: '',
        amount: '',
        nav: '',
        units: '',
      });
      if (onSuccess) onSuccess();
    }
    
    setLoading(false);
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Add Manual Transaction</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fund Name *
          </label>
          <input
            type="text"
            name="fund_name"
            value={formData.fund_name}
            onChange={handleChange}
            className="input"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date *
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className="input"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount (NPR) *
            </label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              className="input"
              step="0.01"
              min="0"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              NAV *
            </label>
            <input
              type="number"
              name="nav"
              value={formData.nav}
              onChange={handleChange}
              className="input"
              step="0.0001"
              min="0"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Units (Optional)
          </label>
          <input
            type="number"
            name="units"
            value={formData.units}
            onChange={handleChange}
            className="input"
            step="0.0001"
            min="0"
            placeholder="Auto-calculated if left blank"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full"
        >
          {loading ? 'Adding...' : 'Add Transaction'}
        </button>
      </form>
    </div>
  );
};

export default TransactionForm;
