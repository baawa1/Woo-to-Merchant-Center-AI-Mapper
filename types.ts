
export interface WooProduct {
  ID: string;
  Type: string;
  SKU: string;
  Name: string;
  Description: string;
  "Short description": string;
  "Regular price": string;
  "Sale price": string;
  "In stock?": string;
  Stock: string;
  Images: string;
  Categories: string;
  Brands: string; // Sometimes under "Brands" or "Product Brands"
  "Product Brands"?: string;
  "product link"?: string;
  "Meta: _product_url"?: string;
  [key: string]: string | undefined; // Allow dynamic access for attributes
}

export interface MerchantProduct {
  id: string;
  title: string;
  
  // Google Listings & Ads Attributes
  mpn: string;
  brand: string;
  condition: string;
  gender: string;
  size: string;
  size_system: string;
  size_type: string;
  color: string;
  material: string;
  pattern: string;
  age_group: string;
  multipack: string;
  is_bundle: string;
  availability_date: string;
  adult: string;
}

export interface AIResponse {
  mpn: string;
  brand: string;
  color: string;
  material: string;
  pattern: string;
  gender: string;
  age_group: string;
  size: string;
  size_system: string;
  size_type: string;
  is_bundle: boolean;
  multipack: number;
  adult: boolean;
  condition: string;
}

export enum AppState {
  UPLOAD = 'UPLOAD',
  PREVIEW = 'PREVIEW',
  PROCESSING = 'PROCESSING',
  COMPLETE = 'COMPLETE'
}
