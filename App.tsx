import React, { useState, useCallback } from 'react';
import { parseCSV, generateCSV } from './services/csvService';
import { enrichProductWithAI } from './services/geminiService';
import { WooProduct, MerchantProduct, AppState } from './types';
import FileUpload from './components/FileUpload';
import ProcessingView from './components/ProcessingView';
import ResultsTable from './components/ResultsTable';
import { LayoutGrid, AlertCircle, ShoppingBag } from 'lucide-react';

// Helper to strip HTML tags
const stripHtml = (html: string) => {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
};

// Helper to format currency
const formatPrice = (price: string, currency: string) => {
    if(!price) return "";
    // Robust cleanup: remove commas, currency symbols, keep dots and numbers
    const cleanPrice = price.replace(/[^0-9.]/g, ''); 
    const num = parseFloat(cleanPrice);
    if(isNaN(num)) return price;
    return `${num.toFixed(2)} ${currency}`;
};

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.UPLOAD);
  const [sourceData, setSourceData] = useState<WooProduct[]>([]);
  const [processedData, setProcessedData] = useState<MerchantProduct[]>([]);
  const [fileName, setFileName] = useState('');
  const [progress, setProgress] = useState(0);
  const [currentProduct, setCurrentProduct] = useState('');
  const [currency, setCurrency] = useState('NGN');
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = useCallback((text: string, name: string) => {
    try {
      const parsed = parseCSV(text);
      if (parsed.length === 0) {
        setError("Could not parse products from CSV. Check format.");
        return;
      }
      setSourceData(parsed);
      setFileName(name);
      setAppState(AppState.PREVIEW);
      setError(null);
    } catch (err) {
      setError("Failed to parse CSV file.");
    }
  }, []);

  const processProducts = async () => {
    setAppState(AppState.PROCESSING);
    setProgress(0);
    const results: MerchantProduct[] = [];

    // Filter only parents or simple products to avoid variant duplicates if necessary,
    // but Merchant Center often wants variants. We will process all.
    // However, the sample shows standard simple products.

    for (let i = 0; i < sourceData.length; i++) {
      const p = sourceData[i];
      setCurrentProduct(p.Name);
      
      // Basic Mapping Logic
      const images = p.Images ? p.Images.split(',').map(s => s.trim()) : [];
      const mainImage = images.length > 0 ? images[0] : '';
      const additionalImages = images.slice(1).join(',');
      
      const description = stripHtml(p.Description || p["Short description"]);

      // AI Enrichment
      // We process sequentially to avoid rate limits on client side
      let aiData;
      try {
        aiData = await enrichProductWithAI(p);
      } catch (e) {
        console.error("AI Error for", p.Name);
        aiData = {
            product_highlight: [],
            product_detail: "",
            color: "",
            gender: "unisex",
            age_group: "adult",
            brand: "",
            material: ""
        } as any;
      }

      // Determine Brand Priority
      let brand = p.Brands || p["Product Brands"] || aiData.brand || "Generic";

      // Final Object Construction
      const merchantP: MerchantProduct = {
        id: p.SKU || p.ID,
        title: p.Name,
        description: description.substring(0, 5000), // Max limit safe
        availability: p["In stock?"] === '1' ? 'in_stock' : 'out_of_stock',
        link: p["product link"] || p["Meta: _product_url"] || "",
        image_link: mainImage,
        additional_image_link: additionalImages,
        price: formatPrice(p["Regular price"], currency),
        sale_price: p["Sale price"] ? formatPrice(p["Sale price"], currency) : undefined,
        brand: brand,
        gtin: p["GTIN, UPC, EAN, or ISBN"] || "",
        mpn: p.SKU,
        product_highlight: aiData.product_highlight ? `"${aiData.product_highlight.join('", "')}"` : "",
        product_detail: aiData.product_detail,
        condition: 'new', // WooCommerce usually sells new items
        adult: 'no',
        color: aiData.color,
        gender: aiData.gender as any,
        age_group: aiData.age_group as any,
        material: aiData.material,
        item_group_id: p.Parent && p.Parent !== '0' ? p.Parent : undefined // Group variants
      };

      results.push(merchantP);
      setProgress(i + 1);
    }

    setProcessedData(results);
    setAppState(AppState.COMPLETE);
  };

  const handleDownload = () => {
    const csvContent = generateCSV(processedData);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `merchant_center_${fileName}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    setAppState(AppState.UPLOAD);
    setSourceData([]);
    setProcessedData([]);
    setFileName('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-600">
              Woo to Merchant Center
            </h1>
          </div>
          <div className="text-sm text-slate-500">
             Powered by Gemini 2.5 Flash
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3 text-red-700">
                <AlertCircle className="w-5 h-5" />
                {error}
            </div>
        )}

        {appState === AppState.UPLOAD && (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <FileUpload onFileUpload={handleFileUpload} />
            <div className="mt-8 text-center text-slate-400 text-sm max-w-lg">
                <p>Supports standard WooCommerce Product Export CSVs.</p>
                <p>Private data is processed locally and via Google's secure AI API.</p>
            </div>
          </div>
        )}

        {appState === AppState.PREVIEW && (
          <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold mb-4">Preview Configuration</h2>
            <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex justify-between items-center mb-3">
                <span className="text-slate-600">File:</span>
                <span className="font-medium text-slate-900">{fileName}</span>
              </div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-slate-600">Products detected:</span>
                <span className="font-medium text-slate-900">{sourceData.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Currency:</span>
                <select 
                    value={currency} 
                    onChange={(e) => setCurrency(e.target.value)}
                    className="ml-2 bg-white text-slate-900 border border-slate-300 rounded-md px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                >
                    <option value="NGN">NGN (₦)</option>
                    <option value="USD">USD ($)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="EUR">EUR (€)</option>
                </select>
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={handleReset}
                className="flex-1 px-4 py-3 text-slate-700 bg-white border border-slate-300 rounded-lg font-medium hover:bg-slate-50"
              >
                Cancel
              </button>
              <button 
                onClick={processProducts}
                className="flex-1 px-4 py-3 text-white bg-blue-600 rounded-lg font-medium hover:bg-blue-700 shadow-md flex justify-center items-center gap-2"
              >
                <LayoutGrid className="w-4 h-4" />
                Start AI Processing
              </button>
            </div>
          </div>
        )}

        {appState === AppState.PROCESSING && (
          <div className="flex flex-col items-center justify-center min-h-[50vh]">
            <ProcessingView 
                total={sourceData.length} 
                current={progress} 
                currentProductName={currentProduct}
            />
          </div>
        )}

        {appState === AppState.COMPLETE && (
          <ResultsTable 
            products={processedData} 
            onDownload={handleDownload} 
            onReset={handleReset} 
          />
        )}

      </main>
    </div>
  );
}