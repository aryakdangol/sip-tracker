import { useState, ChangeEvent } from 'react';
import { useAppDispatch } from '../store/store';
import { uploadExcel } from '../store/slices/transactionSlice';
import { ExcelUploadResponse } from '../types';

interface ExcelUploadProps {
  onSuccess?: (response: ExcelUploadResponse) => void;
}

const ExcelUpload = ({ onSuccess }: ExcelUploadProps) => {
  const dispatch = useAppDispatch();
  const [file, setFile] = useState<File | null>(null);
  const [fundName, setFundName] = useState<string>('');
  const [uploading, setUploading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const validExtensions = ['.xlsx', '.xls', '.csv'];
      const fileExtension = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();
      
      if (validExtensions.includes(fileExtension)) {
        setFile(selectedFile);
        setError(null);
      } else {
        setError('Please select a valid Excel (.xlsx, .xls) or CSV (.csv) file');
        setFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    if (!fundName.trim()) {
      setError('Fund name is mandatory');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const result = await dispatch(uploadExcel({ file, fundName: fundName || null }));
      
      if (result.type === 'transactions/uploadExcel/fulfilled') {
        setFile(null);
        setFundName('');
        if (onSuccess) onSuccess(result.payload as ExcelUploadResponse);
      } else {
        setError((result.payload as string) || 'Upload failed');
      }
    } catch (err) {
      setError('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Upload Excel/CSV File</h3>
      
      {error && (
        <div className="mb-4 p-3 bg-danger-50 border border-danger-200 text-danger-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Expected Format Guide */}
      <div className="mb-4 p-4 bg-primary-50 border border-primary-200 rounded-lg">
        <h4 className="text-sm font-semibold text-primary-900 mb-2">📋 Expected File Format</h4>
        <div className="text-xs text-primary-800 space-y-2">
          <p className="font-medium">Required Columns (in any order):</p>
          <div className="grid grid-cols-2 gap-2 ml-2">
            <div>
              <span className="font-mono bg-white px-2 py-1 rounded">Quantity</span> or <span className="font-mono bg-white px-2 py-1 rounded">Units</span>
            </div>
            <div>
              <span className="font-mono bg-white px-2 py-1 rounded">Amount</span>
            </div>
            <div>
              <span className="font-mono bg-white px-2 py-1 rounded">Applied Date</span> or <span className="font-mono bg-white px-2 py-1 rounded">Date</span>
            </div>
            <div>
              <span className="font-mono bg-white px-2 py-1 rounded">NAV</span> <span className="text-gray-600">(optional)</span>
            </div>
          </div>
          <p className="mt-3 font-medium">Example Values:</p>
          <div className="ml-2 bg-white p-2 rounded font-mono text-xs">
            <div>Quantity: 100.5000</div>
            <div>Amount: 5000.00</div>
            <div>Applied Date: 2024-01-15 or 15/01/2024</div>
            <div>NAV: 10.5000 (defaults to 10.0000 if missing)</div>
          </div>
          <p className="mt-2 text-primary-700">
            ℹ️ <strong>Auto-calculation:</strong> Remaining fields will be auto-calculated:
            <br />• Units = Amount ÷ NAV
            <br />• NAV = Amount ÷ Units
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Fund Name <span className="text-danger-600">*</span>
          </label>
          <input
            type="text"
            value={fundName}
            onChange={(e) => setFundName(e.target.value)}
            placeholder="e.g., NABIL Equity Fund"
            className="input"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Specify the mutual fund name for all transactions in this file
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Excel or CSV File
          </label>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-lg file:border-0
              file:text-sm file:font-medium
              file:bg-primary-50 file:text-primary-700
              hover:file:bg-primary-100
              file:cursor-pointer cursor-pointer"
          />
          {file && (
            <p className="text-sm text-gray-600 mt-2">
              Selected: {file.name}
            </p>
          )}
        </div>

        <button
          onClick={handleUpload}
          disabled={!file || uploading}
          className="btn btn-primary w-full"
        >
          {uploading ? 'Uploading...' : 'Upload & Import'}
        </button>
      </div>
    </div>
  );
};

export default ExcelUpload;
