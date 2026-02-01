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
      if (selectedFile.name.endsWith('.xlsx') || selectedFile.name.endsWith('.xls')) {
        setFile(selectedFile);
        setError(null);
      } else {
        setError('Please select a valid Excel file (.xlsx or .xls)');
        setFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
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
      <h3 className="text-lg font-semibold mb-4">Upload Excel File</h3>
      
      {error && (
        <div className="mb-4 p-3 bg-danger-50 border border-danger-200 text-danger-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Fund Name (Optional)
          </label>
          <input
            type="text"
            value={fundName}
            onChange={(e) => setFundName(e.target.value)}
            placeholder="e.g., NABIL Equity Fund"
            className="input"
          />
          <p className="text-xs text-gray-500 mt-1">
            Leave blank if fund name is in Excel file
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Excel File
          </label>
          <input
            type="file"
            accept=".xlsx,.xls"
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
