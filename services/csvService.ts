import { WooProduct, MerchantProduct } from '../types';

export const parseCSV = (csvText: string): WooProduct[] => {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  // State machine parser to handle multi-line fields correctly
  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        // Handle escaped double quote: "" -> "
        currentField += '"';
        i++; // Skip the next quote
      } else if (char === '"') {
        // Exiting quoted field
        inQuotes = false;
      } else {
        // Inside quotes, just add the character (including newlines/commas)
        currentField += char;
      }
    } else {
      if (char === '"') {
        // Entering quoted field
        inQuotes = true;
      } else if (char === ',') {
        // Field separator
        currentRow.push(currentField);
        currentField = '';
      } else if (char === '\n') {
         // Row separator
         currentRow.push(currentField);
         rows.push(currentRow);
         currentRow = [];
         currentField = '';
      } else if (char === '\r') {
         // Handle Windows \r\n or Mac \r
         if (nextChar === '\n') i++; // consume next \n
         currentRow.push(currentField);
         rows.push(currentRow);
         currentRow = [];
         currentField = '';
      } else {
        // Regular character
        currentField += char;
      }
    }
  }
  
  // Push the last field/row if any data remains
  if (currentRow.length > 0 || currentField.length > 0) {
      currentRow.push(currentField);
      rows.push(currentRow);
  }

  if (rows.length < 2) return [];

  // Assume first row is headers
  const headers = rows[0].map(h => h.trim());
  
  const result: WooProduct[] = [];

  for (let i = 1; i < rows.length; i++) {
    const values = rows[i];
    
    // Skip empty rows
    if (values.length === 0 || (values.length === 1 && values[0].trim() === '')) continue;

    const obj: any = {};
    
    headers.forEach((header, index) => {
      obj[header] = values[index] || '';
    });

    // Basic validation to ensure it looks like a product row
    // WooCommerce exports typically always have an ID or SKU
    if (obj['ID'] || obj['SKU'] || obj['Name']) {
        result.push(obj as WooProduct);
    }
  }

  return result;
};

export const generateCSV = (products: MerchantProduct[]): string => {
  if (products.length === 0) return '';

  // Exact headers as requested for Google Merchant Center
  const headers = [
    'id', 'title', 'description', 'availability', 'availability date', 'expiration date', 
    'link', 'mobile link', 'image link', 'price', 'sale price', 'sale price effective date', 
    'identifier exists', 'gtin', 'mpn', 'brand', 'product highlight', 'product detail', 
    'additional image link', 'condition', 'adult', 'color', 'size', 'size type', 
    'size system', 'gender', 'material', 'pattern', 'age group', 'multipack', 'is bundle', 
    'unit pricing measure', 'unit pricing base measure', 'energy efficiency class', 
    'min energy efficiency class', 'max energy efficiency class', 'item group id', 
    'sell on google quantity'
  ];

  const escapeCSV = (val: string | undefined) => {
    if (val === undefined || val === null) return '';
    const stringVal = String(val);
    // If value contains comma, quote, or newline, wrap in quotes and escape internal quotes
    if (stringVal.includes(',') || stringVal.includes('"') || stringVal.includes('\n') || stringVal.includes('\r')) {
      return `"${stringVal.replace(/"/g, '""')}"`;
    }
    return stringVal;
  };

  const headerRow = headers.join(',');
  
  const rows = products.map(p => {
    // Logic for identifier exists: 'yes' if we have GTIN or (MPN and Brand), 'no' otherwise (custom goods)
    const hasIdentifier = !!(p.gtin || (p.mpn && p.brand));
    const identifierExists = hasIdentifier ? 'yes' : 'no';

    return [
      escapeCSV(p.id),
      escapeCSV(p.title),
      escapeCSV(p.description),
      escapeCSV(p.availability),
      '', // availability date
      '', // expiration date
      escapeCSV(p.link),
      '', // mobile link
      escapeCSV(p.image_link),
      escapeCSV(p.price),
      escapeCSV(p.sale_price),
      '', // sale price effective date
      escapeCSV(identifierExists),
      escapeCSV(p.gtin),
      escapeCSV(p.mpn),
      escapeCSV(p.brand),
      escapeCSV(p.product_highlight),
      escapeCSV(p.product_detail),
      escapeCSV(p.additional_image_link),
      escapeCSV(p.condition),
      escapeCSV(p.adult),
      escapeCSV(p.color),
      '', // size
      '', // size type
      '', // size system
      escapeCSV(p.gender),
      escapeCSV(p.material),
      '', // pattern
      escapeCSV(p.age_group),
      '', // multipack
      '', // is bundle
      '', // unit pricing measure
      '', // unit pricing base measure
      '', // energy efficiency class
      '', // min energy efficiency class
      '', // max energy efficiency class
      escapeCSV(p.item_group_id),
      '' // sell on google quantity
    ].join(',');
  });

  return [headerRow, ...rows].join('\n');
};