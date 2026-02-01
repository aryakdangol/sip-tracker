import { useEffect, useState, ChangeEvent, FormEvent } from 'react';
import { format, parseISO } from 'date-fns';
import Navbar from '../components/Navbar';
import { futureSipApi } from '../api/portfolioApi';
import { FutureSip } from '../types';

interface FormData {
  fund_name: string;
  planned_date: string;
  planned_amount: string;
}

const FutureSips = () => {
  const [futureSips, setFutureSips] = useState<FutureSip[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [formData, setFormData] = useState<FormData>({
    fund_name: '',
    planned_date: '',
    planned_amount: '',
  });
  const [submitting, setSubmitting] = useState<boolean>(false);

  const fetchFutureSips = async () => {
    try {
      const data = await futureSipApi.getAll();
      setFutureSips(data);
    } catch (error) {
      console.error('Failed to fetch future SIPs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFutureSips();
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await futureSipApi.create({
        fund_name: formData.fund_name,
        planned_date: formData.planned_date,
        planned_amount: parseFloat(formData.planned_amount),
      });

      setFormData({
        fund_name: '',
        planned_date: '',
        planned_amount: '',
      });

      await fetchFutureSips();
    } catch (error) {
      console.error('Failed to create future SIP:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this planned SIP?')) {
      try {
        await futureSipApi.delete(id);
        await fetchFutureSips();
      } catch (error) {
        console.error('Failed to delete future SIP:', error);
      }
    }
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-NP', {
      style: 'currency',
      currency: 'NPR',
      minimumFractionDigits: 2,
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Future SIPs</h1>
          <p className="text-gray-600 mt-1">Plan your upcoming SIP investments</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Add Future SIP</h3>
              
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
                    Planned Date *
                  </label>
                  <input
                    type="date"
                    name="planned_date"
                    value={formData.planned_date}
                    onChange={handleChange}
                    className="input"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Planned Amount (NPR) *
                  </label>
                  <input
                    type="number"
                    name="planned_amount"
                    value={formData.planned_amount}
                    onChange={handleChange}
                    className="input"
                    step="0.01"
                    min="0"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary w-full"
                >
                  {submitting ? 'Adding...' : 'Add Future SIP'}
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Planned SIPs</h3>
              
              {loading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
              ) : futureSips.length > 0 ? (
                <div className="space-y-3">
                  {futureSips.map((sip) => (
                    <div key={sip.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200 flex justify-between items-center">
                      <div>
                        <h4 className="font-semibold text-gray-900">{sip.fund_name}</h4>
                        <div className="flex gap-4 mt-2 text-sm text-gray-600">
                          <div>
                            <span className="font-medium">Date:</span>{' '}
                            {format(parseISO(sip.planned_date), 'MMM dd, yyyy')}
                          </div>
                          <div>
                            <span className="font-medium">Amount:</span>{' '}
                            {formatCurrency(sip.planned_amount)}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDelete(sip.id)}
                        className="btn btn-danger text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No planned SIPs yet</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FutureSips;
