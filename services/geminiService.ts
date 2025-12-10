
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { WooProduct, AIResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const productSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    mpn: {
      type: Type.STRING,
      description: "Manufacturer Part Number. Use SKU if not found in text.",
    },
    brand: {
      type: Type.STRING,
      description: "The brand name.",
    },
    color: {
      type: Type.STRING,
      description: "Primary color(s) of the product (e.g. Red, Blue, Multi-colored).",
    },
    material: {
      type: Type.STRING,
      description: "Primary material (e.g. Cotton, Polyester, Gold, Leather).",
    },
    pattern: {
      type: Type.STRING,
      description: "Pattern (e.g. Striped, Polka Dot, Paisley, Solid).",
    },
    gender: {
      type: Type.STRING,
      enum: ["male", "female", "unisex"],
      description: "Gender intended for the product.",
    },
    age_group: {
      type: Type.STRING,
      enum: ["newborn", "infant", "toddler", "kids", "adult"],
      description: "Age group intended for the product. Use 'kids' for children.",
    },
    size: {
      type: Type.STRING,
      description: "The size value (e.g. S, M, L, XL, 42, 10, One Size).",
    },
    size_system: {
      type: Type.STRING,
      enum: ["AU", "BR", "CN", "DE", "EU", "FR", "IT", "JP", "MEX", "UK", "US"],
      description: "Country code for size system. Default to local system if inferred.",
    },
    size_type: {
      type: Type.STRING,
      enum: ["regular", "petite", "plus", "big", "tall", "maternity"],
      description: "Cut of the apparel.",
    },
    is_bundle: {
      type: Type.BOOLEAN,
      description: "Is this a merchant-defined bundle of different products?",
    },
    multipack: {
      type: Type.NUMBER,
      description: "Number of identical items in a multipack. 0 if single item.",
    },
    adult: {
      type: Type.BOOLEAN,
      description: "Is this adult-oriented content (sexually suggestive)?",
    },
    condition: {
      type: Type.STRING,
      enum: ["new", "refurbished", "used"],
      description: "Condition of the product.",
    }
  },
  required: ["brand", "color", "gender", "age_group", "condition"],
};

export const enrichProductWithAI = async (product: WooProduct): Promise<AIResponse> => {
  try {
    const prompt = `
      Analyze this WooCommerce product to extract attributes for Google Merchant Center / Google Listings & Ads.
      
      Product Name: ${product.Name}
      Description: ${product.Description.substring(0, 1000)}
      Short Desc: ${product["Short description"]}
      Categories: ${product.Categories}
      Tags: ${product.Tags || ''}
      SKU: ${product.SKU}
      Attributes: ${JSON.stringify(
        Object.keys(product)
          .filter(k => k.startsWith('Attribute'))
          .map(k => `${k}: ${product[k]}`)
      )}
      
      Extract the following:
      1. MPN (Manufacturer Part Number) - if distinct from SKU, otherwise use SKU.
      2. Brand - Infer from title if missing.
      3. Condition (new/used/refurbished).
      4. Gender (male/female/unisex).
      5. Age Group (newborn/infant/toddler/kids/adult).
      6. Size, Size System (US/UK/EU etc), Size Type (Regular/Plus etc).
      7. Color, Material, Pattern.
      8. Is it a Bundle? Is it a Multipack? Is it Adult content?
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: productSchema,
        temperature: 0.1, 
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response text from AI");
    
    return JSON.parse(text) as AIResponse;

  } catch (error) {
    console.error("Error enhancing product:", product.Name, error);
    // Return safe fallback defaults
    return {
      mpn: product.SKU,
      brand: "",
      color: "",
      material: "",
      pattern: "",
      gender: "unisex",
      age_group: "adult",
      size: "",
      size_system: "",
      size_type: "",
      is_bundle: false,
      multipack: 0,
      adult: false,
      condition: "new"
    };
  }
};
