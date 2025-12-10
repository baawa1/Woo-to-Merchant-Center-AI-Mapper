
import React from 'react';
import { MerchantProduct } from '../types';
import { Download, AlertTriangle } from 'lucide-react';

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
          <h2 className="text-xl font-bold text-slate-800">Attributes Generated</h2>
          <p className="text-slate-500 text-sm">
            Ready to export {products.length} products for WooCommerce Import (GLA Attributes)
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
        <table className="w-full text-xs text-left text-slate-600">
          <thead className="text-xs text-slate-700 uppercase bg-slate-100 sticky top-0">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Brand</th>
              <th className="px-4 py-3">MPN</th>
              <th className="px-4 py-3">Color</th>
              <th className="px-4 py-3">Gender</th>
              <th className="px-4 py-3">Age Group</th>
              <th className="px-4 py-3">Size Info</th>
              <th className="px-4 py-3">Material</th>
              <th className="px-4 py-3">Cond.</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, idx) => (
              <tr key={idx} className="bg-white border-b hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">{product.id}</td>
                <td className="px-4 py-3">
                  <div className="truncate max-w-[150px]" title={product.title}>{product.title}</div>
                </td>
                <td className="px-4 py-3">{product.brand}</td>
                <td className="px-4 py-3 font-mono text-slate-500">{product.mpn}</td>
                <td className="px-4 py-3">{product.color}</td>
                <td className="px-4 py-3">
                    {product.gender && (
                      <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded border border-purple-100">
                        {product.gender}
                      </span>
                    )}
                </td>
                <td className="px-4 py-3">{product.age_group}</td>
                <td className="px-4 py-3">
                   {product.size && <div className="font-semibold">{product.size}</div>}
                   {product.size_system && <div className="text-[10px] text-slate-400">{product.size_system}</div>}
                </td>
                <td className="px-4 py-3 truncate max-w-[100px]" title={product.material}>{product.material}</td>
                <td className="px-4 py-3">{product.condition}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="p-4 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 flex justify-between items-center">
        <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span>Import this CSV back into WooCommerce to update meta fields for Google Listings & Ads.</span>
        </div>
        <div>
            Rows: {products.length}
        </div>
      </div>
    </div>
  );
};

export default ResultsTable;
