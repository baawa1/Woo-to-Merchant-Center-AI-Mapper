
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
    if (obj['ID'] || obj['SKU'] || obj['Name']) {
        result.push(obj as WooProduct);
    }
  }

  return result;
};

export const generateCSV = (products: MerchantProduct[]): string => {
  if (products.length === 0) return '';

  // Headers for WooCommerce Import targeting Google Listings & Ads meta fields
  const headers = [
    'ID', 
    'Name', // Included for reference, though ID is key for import
    'Meta: _wc_gla_mpn',
    'Meta: _wc_gla_brand',
    'Meta: _wc_gla_condition',
    'Meta: _wc_gla_gender',
    'Meta: _wc_gla_size',
    'Meta: _wc_gla_size_system',
    'Meta: _wc_gla_size_type',
    'Meta: _wc_gla_color',
    'Meta: _wc_gla_material',
    'Meta: _wc_gla_pattern',
    'Meta: _wc_gla_ageGroup',
    'Meta: _wc_gla_multipack',
    'Meta: _wc_gla_isBundle',
    'Meta: _wc_gla_availability_date',
    'Meta: _wc_gla_adult'
  ];

  const escapeCSV = (val: string | undefined) => {
    if (val === undefined || val === null) return '';
    const stringVal = String(val);
    if (stringVal.includes(',') || stringVal.includes('"') || stringVal.includes('\n') || stringVal.includes('\r')) {
      return `"${stringVal.replace(/"/g, '""')}"`;
    }
    return stringVal;
  };

  const headerRow = headers.join(',');
  
  const rows = products.map(p => {
    return [
      escapeCSV(p.id),
      escapeCSV(p.title),
      escapeCSV(p.mpn),
      escapeCSV(p.brand),
      escapeCSV(p.condition),
      escapeCSV(p.gender),
      escapeCSV(p.size),
      escapeCSV(p.size_system),
      escapeCSV(p.size_type),
      escapeCSV(p.color),
      escapeCSV(p.material),
      escapeCSV(p.pattern),
      escapeCSV(p.age_group),
      escapeCSV(p.multipack),
      escapeCSV(p.is_bundle),
      escapeCSV(p.availability_date),
      escapeCSV(p.adult)
    ].join(',');
  });

  return [headerRow, ...rows].join('\n');
};
