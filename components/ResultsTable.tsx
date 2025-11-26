import React from 'react';
import { MerchantProduct } from '../types';
import { Download, Check, AlertTriangle } from 'lucide-react';

interface ResultsTableProps {
  products: MerchantProduct[];
  onDownload: () => void;
  onReset: () => void;
}

const ResultsTable: React.FC<ResultsTableProps> = ({ products, onDownload, onReset }) => {
  return (
    <div className="w-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full max-h-[80vh]">
      <div className="p-6 border-b border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Processing Complete</h2>
          <p className="text-slate-500 text-sm">
            Ready to export {products.length} products to Google Sheets
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={onReset}
            className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            Start Over
          </button>
          <button 
            onClick={onDownload}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 shadow-sm"
          >
            <Download className="w-4 h-4" />
            Download CSV
          </button>
        </div>
      </div>

      <div className="overflow-auto flex-1 p-0">
        <table className="w-full text-sm text-left text-slate-600">
          <thead className="text-xs text-slate-700 uppercase bg-slate-100 sticky top-0">
            <tr>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3">Title</th>
              <th className="px-6 py-3">Price</th>
              <th className="px-6 py-3">Brand</th>
              <th className="px-6 py-3">AI Highlights</th>
              <th className="px-6 py-3">Demographics</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, idx) => (
              <tr key={idx} className="bg-white border-b hover:bg-slate-50">
                <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">{product.id}</td>
                <td className="px-6 py-4">
                  <div className="truncate max-w-xs" title={product.title}>{product.title}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {product.sale_price ? (
                    <div>
                      <span className="text-red-600 font-bold">{product.sale_price}</span>
                      <span className="text-slate-400 text-xs line-through ml-1">{product.price}</span>
                    </div>
                  ) : (
                    <span className="font-semibold">{product.price}</span>
                  )}
                </td>
                <td className="px-6 py-4">{product.brand}</td>
                <td className="px-6 py-4">
                  <div className="text-xs text-slate-500 max-w-xs">
                     {product.product_highlight?.split(',').slice(0, 2).map((h, i) => (
                       <div key={i} className="flex items-start gap-1">
                         <span className="mt-1 w-1 h-1 bg-blue-400 rounded-full flex-shrink-0"></span>
                         <span className="truncate">{h.replace(/"/g, '')}</span>
                       </div>
                     ))}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-1 flex-wrap">
                    {product.gender && (
                      <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs">
                        {product.gender}
                      </span>
                    )}
                    {product.age_group && (
                      <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs">
                        {product.age_group}
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="p-4 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 flex justify-between items-center">
        <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span>Check "Product Highlight" and "Product Detail" columns in Google Sheets after upload.</span>
        </div>
        <div>
            Total Rows: {products.length}
        </div>
      </div>
    </div>
  );
};

export default ResultsTable;