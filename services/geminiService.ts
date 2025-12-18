
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Language, ProductCategory } from "../types";
import { calculateHealthScore, calculateNutriScore } from "../utils/scoreCalculator";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const KNOWN_BANS: Record<string, string[]> = {
  "titanium dioxide": ["EU (Food)"],
  "e171": ["EU (Food)"],
  "potassium bromate": ["EU", "UK", "Canada", "India"],
  "isobutylparaben": ["EU", "ASEAN"],
  "isopropylparaben": ["EU", "ASEAN"],
  "formaldehyde": ["EU", "Canada"],
  "quaternium-15": ["EU"],
  "dibutyl phthalate": ["EU", "California"],
  "triclosan": ["EU"],
  "sodium lauryl sulfate": ["Caution: Irritant"],
  "sls": ["Caution: Irritant"]
};

// Suspect ingredients that aren't necessarily banned but should be flagged
const SUSPECT_ITEMS = [
  "aspartame", "acesulfame", "sucralose", "bha", "bht", "msg", "monosodium glutamate",
  "high fructose corn syrup", "hfcs", "artificial color", "red 40", "yellow 5", "blue 1"
];

/**
 * Utility to safely parse JSON from model output, handling potential markdown markers or truncation
 */
function safeJsonParse(text: string): any {
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\n?/, '').replace(/\n?```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\n?/, '').replace(/\n?```$/, '');
  }
  
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("JSON Parse Error. Content preview:", cleaned.substring(0, 100));
    throw e;
  }
}

/**
 * Step 1: Categorize the product based on images.
 */
async function determineCategory(parts: any[]): Promise<ProductCategory> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [...parts, { text: "Determine if this product is FOOD, MEDICINE, or BEAUTY. Return JSON with key 'category'." }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING, description: "One of: FOOD, MEDICINE, BEAUTY" }
        },
        required: ["category"]
      }
    }
  });

  try {
    const json = safeJsonParse(response.text);
    const category = json.category?.toUpperCase();
    if (['FOOD', 'MEDICINE', 'BEAUTY'].includes(category)) {
      return category as ProductCategory;
    }
  } catch (e) {
    console.error("Category parsing failed", e);
  }
  return 'FOOD';
}

/**
 * Specialized extraction for FOOD (TruthBite)
 */
async function extractFoodData(parts: any[], lang: Language): Promise<Partial<AnalysisResult>> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [...parts, { text: `Target Language: ${lang}. 
    1. Extract brand, summary, 100g nutrition, and ingredients. 
    2. TRUTH VS HYPE: Identify marketing claims on the front and compare to back label.
    Be extremely concise to avoid JSON truncation.` }] },
    config: {
      systemInstruction: "Expert food scientist. Normalize nutrition to 100g. VERIFY front claims. Flag any artificial sweeteners or harmful preservatives as riskLevel 'caution' or 'avoid'. Limit ingredient descriptions to 8 words maximum.",
      responseMimeType: "application/json",
      maxOutputTokens: 8192,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          productName: { type: Type.STRING },
          summary: { type: Type.STRING },
          foodData: {
            type: Type.OBJECT,
            properties: {
              servingSize: { type: Type.STRING },
              sugarPerServingGrams: { type: Type.NUMBER },
              sugarTeaspoons: { type: Type.NUMBER },
              nutritionPer100g: {
                type: Type.OBJECT,
                properties: {
                  energyKJ: { type: Type.NUMBER },
                  sugarGrams: { type: Type.NUMBER },
                  satFatGrams: { type: Type.NUMBER },
                  sodiumMg: { type: Type.NUMBER },
                  fiberGrams: { type: Type.NUMBER },
                  proteinGrams: { type: Type.NUMBER },
                  fruitVegPercent: { type: Type.NUMBER }
                }
              },
              ingredients: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    originalName: { type: Type.STRING },
                    translatedName: { type: Type.STRING },
                    description: { type: Type.STRING },
                    riskLevel: { type: Type.STRING, description: "safe, caution, or avoid" }
                  }
                }
              },
              claims: { 
                type: Type.ARRAY, 
                items: { 
                  type: Type.OBJECT, 
                  properties: { 
                    claim: { type: Type.STRING }, 
                    reality: { type: Type.STRING }, 
                    verdict: { type: Type.STRING, description: "verified, misleading, or unknown" } 
                  } 
                } 
              },
              macros: { type: Type.OBJECT, properties: { carbs: { type: Type.NUMBER }, protein: { type: Type.NUMBER }, fat: { type: Type.NUMBER } } }
            }
          }
        },
        required: ["productName", "summary", "foodData"]
      }
    }
  });
  return safeJsonParse(response.text);
}

/**
 * Specialized extraction for MEDICINE (TruthDose)
 */
async function extractMedicineData(parts: any[], lang: Language): Promise<Partial<AnalysisResult>> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [...parts, { text: `Target Language: ${lang}. Extract APIs and Excipients. Be concise.` }] },
    config: {
      systemInstruction: "Clinical pharmacist. Identify APIs and excipients. Be concise. Ensure valid JSON output.",
      responseMimeType: "application/json",
      maxOutputTokens: 4096,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          productName: { type: Type.STRING },
          summary: { type: Type.STRING },
          medicineData: {
            type: Type.OBJECT,
            properties: {
              requiresPrescription: { type: Type.BOOLEAN },
              simpleUse: { type: Type.STRING },
              dosageInfo: { type: Type.STRING },
              activeIngredients: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, description: { type: Type.STRING } } } },
              inactiveIngredients: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, role: { type: Type.STRING }, description: { type: Type.STRING } } } },
              warnings: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        },
        required: ["productName", "summary", "medicineData"]
      }
    }
  });
  return safeJsonParse(response.text);
}

/**
 * Specialized extraction for BEAUTY (TruthGlow)
 */
async function extractBeautyData(parts: any[], lang: Language): Promise<Partial<AnalysisResult>> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [...parts, { text: `Target Language: ${lang}. 
    1. Extract ingredients. Categorize as ONLY: 'Active', 'Functional', or 'Sensory'.
    2. Identify marketing claims on front vs back panel reality.
    BE EXTREMELY BRIEF. Skip manufacturer addresses or non-INCI text.` }] },
    config: {
      systemInstruction: "Cosmetic chemist. Analyze INCI list. Classify ingredients into ONLY: 'Active', 'Functional', or 'Sensory'. Limit descriptions to 5 words to prevent JSON truncation. If list is very long, focus on the top 15 and hero ingredients.",
      responseMimeType: "application/json",
      maxOutputTokens: 8192,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          productName: { type: Type.STRING },
          summary: { type: Type.STRING },
          beautyData: {
            type: Type.OBJECT,
            properties: {
              usageContext: { type: Type.STRING },
              purchasingConsiderations: { type: Type.ARRAY, items: { type: Type.STRING } },
              marketingClaims: { 
                type: Type.ARRAY, 
                items: { 
                  type: Type.OBJECT, 
                  properties: { 
                    claim: { type: Type.STRING }, 
                    reality: { type: Type.STRING }, 
                    verdict: { type: Type.STRING, description: "verified, misleading, or unknown" } 
                  } 
                } 
              },
              ingredients: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    functionCategory: { type: Type.STRING, description: "Active, Functional, or Sensory" },
                    description: { type: Type.STRING },
                    riskLevel: { type: Type.STRING, description: "safe, caution, or avoid" }
                  }
                }
              }
            }
          }
        },
        required: ["productName", "summary", "beautyData"]
      }
    }
  });
  return safeJsonParse(response.text);
}

export const analyzeImages = async (
  frontImages: string[], 
  backImages: string[],  
  targetLanguage: Language
): Promise<AnalysisResult> => {
  const parts: any[] = [];
  
  backImages.forEach(img => {
    const base64Data = img.split(",")[1];
    if (base64Data) parts.push({ inlineData: { mimeType: "image/jpeg", data: base64Data } });
  });
  
  frontImages.forEach(img => {
    const base64Data = img.split(",")[1];
    if (base64Data) parts.push({ inlineData: { mimeType: "image/jpeg", data: base64Data } });
  });

  let category: ProductCategory = 'FOOD';
  try {
    category = await determineCategory(parts);
    
    let resultData: Partial<AnalysisResult>;

    if (category === 'FOOD') {
      resultData = await extractFoodData(parts, targetLanguage);
    } else if (category === 'MEDICINE') {
      resultData = await extractMedicineData(parts, targetLanguage);
    } else {
      resultData = await extractBeautyData(parts, targetLanguage);
    }

    const finalResult: AnalysisResult = {
      category,
      productName: resultData.productName || "Unknown Product",
      summary: resultData.summary || "No summary available",
      ...resultData
    };

    // Manual Post-processing for Risks & Bans
    if (finalResult.category === 'FOOD' && finalResult.foodData) {
      const food = finalResult.foodData;
      food.ingredients = food.ingredients || [];
      food.claims = food.claims || [];
      food.ingredients.forEach(ing => {
        const name = (ing.originalName || ing.translatedName || "").toLowerCase();
        
        // Check hard bans
        for (const [banned, regions] of Object.entries(KNOWN_BANS)) {
          if (name.includes(banned)) {
            ing.riskLevel = 'avoid';
            ing.bannedIn = regions;
          }
        }
        
        // Check suspect items if not already flagged as avoid
        if (ing.riskLevel !== 'avoid' && SUSPECT_ITEMS.some(s => name.includes(s))) {
          ing.riskLevel = 'caution';
        }
      });
      if (food.nutritionPer100g) {
        const ns = calculateNutriScore(food.nutritionPer100g as any);
        food.nutriScore = ns.score;
      }
      food.healthScore = calculateHealthScore(food.sugarPerServingGrams || 0, food.ingredients, food.macros || { protein: 0 });
    } 
    
    else if (finalResult.category === 'BEAUTY' && finalResult.beautyData) {
      const beauty = finalResult.beautyData;
      beauty.ingredients = beauty.ingredients || [];
      beauty.marketingClaims = beauty.marketingClaims || [];
      beauty.ingredients.forEach(ing => {
        const name = (ing.name || "").toLowerCase();
        for (const [banned, regions] of Object.entries(KNOWN_BANS)) {
          if (name.includes(banned)) {
            ing.riskLevel = 'avoid';
            ing.bannedIn = regions;
          }
        }
        // Sensitive skin irritants check
        if (ing.riskLevel !== 'avoid' && (name.includes('fragrance') || name.includes('parfum') || name.includes('alcohol'))) {
           ing.riskLevel = 'caution';
        }
      });
    } 
    
    else if (finalResult.category === 'MEDICINE' && finalResult.medicineData) {
      const med = finalResult.medicineData;
      med.activeIngredients = med.activeIngredients || [];
      med.inactiveIngredients = med.inactiveIngredients || [];
      med.warnings = med.warnings || [];
    }

    return finalResult;
  } catch (error) {
    console.error("Pipeline Error:", error);
    
    if (category === 'FOOD') {
      throw new Error("TruthBite Error: Label text was too dense or images were blurry. Please try again with a steady, well-lit photo of the ingredients table.");
    } else if (category === 'MEDICINE') {
      throw new Error("TruthDose Error: Drug facts were truncated. Please ensure the label is fully visible and not reflecting light.");
    } else if (category === 'BEAUTY') {
      throw new Error("TruthGlow Error: The ingredient list (INCI) is too complex for a single scan. Try focusing more closely on the ingredient text block alone.");
    }
    
    throw new Error("Analysis failed. Please provide a clearer, more focused image of the product label.");
  }
};
