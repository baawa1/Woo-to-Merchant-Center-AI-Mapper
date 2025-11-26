import React, { useCallback } from 'react';
import { UploadCloud, FileText } from 'lucide-react';

interface FileUploadProps {
  onFileUpload: (content: string, fileName: string) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload }) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      onFileUpload(text, file.name);
    };
    reader.readAsText(file);
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-8 bg-white rounded-xl shadow-sm border border-slate-200 text-center">
      <div className="flex justify-center mb-6">
        <div className="p-4 bg-blue-50 rounded-full">
          <UploadCloud className="w-10 h-10 text-blue-600" />
        </div>
      </div>
      
      <h2 className="text-2xl font-bold text-slate-800 mb-2">Upload your WooCommerce CSV</h2>
      <p className="text-slate-500 mb-8">
        Export your products from WooCommerce and drop the CSV file here. 
        We'll format it for Google Merchant Center.
      </p>

      <label className="relative cursor-pointer group">
        <div className="w-full h-32 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center bg-slate-50 transition group-hover:border-blue-500 group-hover:bg-blue-50">
          <span className="text-slate-600 font-medium group-hover:text-blue-700">
            Click to upload or drag and drop
          </span>
          <span className="text-sm text-slate-400 mt-1">.csv files only</span>
        </div>
        <input 
          type="file" 
          accept=".csv" 
          className="hidden" 
          onChange={handleFileChange}
        />
      </label>

      <div className="mt-6 flex items-start gap-3 p-4 bg-amber-50 text-amber-800 text-sm rounded-lg text-left">
        <FileText className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">Note:</p>
          <p>Ensure your CSV has standard WooCommerce headers like 'ID', 'Name', 'Description', 'Regular Price', etc.</p>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;