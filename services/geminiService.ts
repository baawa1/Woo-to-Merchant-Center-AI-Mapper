import { GoogleGenAI, Type, Schema } from "@google/genai";
import { WooProduct, AIResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const productSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    product_highlight: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of 3 short, punchy selling points (bullet points) max 150 chars total.",
    },
    product_detail: {
      type: Type.STRING,
      description: "Technical specifications in format 'Section: Attribute: Value'. E.g. 'Specs: Material: Cotton'.",
    },
    color: {
      type: Type.STRING,
      description: "The primary color of the product.",
    },
    gender: {
      type: Type.STRING,
      enum: ["male", "female", "unisex"],
      description: "Gender intended for the product.",
    },
    age_group: {
      type: Type.STRING,
      enum: ["newborn", "infant", "toddler", "children", "adult"],
      description: "Age group intended for the product.",
    },
    material: {
      type: Type.STRING,
      description: "Primary material (e.g., Cotton, Metal, Gold).",
    },
    brand: {
      type: Type.STRING,
      description: "The brand name inferred from title or description if not explicitly provided.",
    },
  },
  required: ["product_highlight", "product_detail", "gender", "age_group", "color"],
};

export const enrichProductWithAI = async (product: WooProduct): Promise<AIResponse> => {
  try {
    const prompt = `
      Analyze this WooCommerce product data and extract Google Merchant Center attributes.
      
      Product Name: ${product.Name}
      Description: ${product.Description.substring(0, 1000)} (truncated)
      Categories: ${product.Categories}
      Tags: ${product.Tags || ''}
      Attributes: ${JSON.stringify(
        Object.keys(product)
          .filter(k => k.startsWith('Attribute'))
          .map(k => `${k}: ${product[k]}`)
      )}
      
      Tasks:
      1. Create 3 distinct product highlights.
      2. Format technical details (like material, lens type, movement) into "Section: Attribute: Value" format.
      3. Determine Gender (male/female/unisex).
      4. Determine Age Group.
      5. Extract dominant Color.
      6. Extract Material.
      7. Extract Brand if not obvious.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: productSchema,
        temperature: 0.1, // Low temperature for consistent extraction
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response text from AI");
    
    return JSON.parse(text) as AIResponse;

  } catch (error) {
    console.error("Error enhancing product:", product.Name, error);
    // Return safe fallback defaults
    return {
      product_highlight: [product.Name],
      product_detail: "",
      color: "",
      gender: "unisex",
      age_group: "adult",
      material: "",
      brand: ""
    };
  }
};