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
  description: string;
  availability: 'in_stock' | 'out_of_stock' | 'preorder' | 'backorder';
  link: string;
  image_link: string;
  additional_image_link: string;
  price: string;
  sale_price?: string;
  brand: string;
  gtin?: string;
  mpn?: string;
  product_highlight?: string; // AI Generated
  product_detail?: string; // AI Generated
  condition: 'new' | 'refurbished' | 'used';
  adult: 'yes' | 'no';
  color?: string; // AI Generated
  gender?: 'male' | 'female' | 'unisex'; // AI Generated
  age_group?: 'newborn' | 'infant' | 'toddler' | 'children' | 'adult'; // AI Generated
  material?: string;
  item_group_id?: string;
}

export interface AIResponse {
  product_highlight: string[];
  product_detail: string;
  color: string;
  gender: string;
  age_group: string;
  material: string;
  brand: string; // Fallback if not found in CSV
}

export enum AppState {
  UPLOAD = 'UPLOAD',
  PREVIEW = 'PREVIEW',
  PROCESSING = 'PROCESSING',
  COMPLETE = 'COMPLETE'
}
