
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Language, ProductCategory } from "../types";
import { calculateHealthScore, calculateNutriScore } from "../utils/scoreCalculator";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are 'TrueLabel', an intelligent product decoder. Your job is to analyze product images (labels, packaging) and provide transparency based on the product category.

PHASE 1: CATEGORIZATION
First, determine the product category:
1. 'FOOD': Packaged foods, drinks, snacks.
2. 'MEDICINE': Tablets, syrups, supplements, pharmaceutical drugs.
3. 'BEAUTY': Skincare, cosmetics, shampoos, lotions, personal care.

PHASE 2: EXTRACTION
Based on the category, extract the specific data below.

--- IF FOOD ---
Act as 'TruthBite'. 
- Extract nutrition info (sugar, macros, energy).
- Calculate teaspoons of sugar (grams / 4.2).
- Decode ingredients into simple terms in the target language.
- Judge claims (Truth vs Hype).
- Identify banned ingredients.

--- IF MEDICINE ---
Act as 'TruthDose'. Focus on CLARITY, not medical advice.
- Separate 'Active Ingredients' (API) from 'Inactive Ingredients' (Excipients).
- For Excipients, explain their ROLE (Binder, Filler, Colorant, Preservative).
- Dosage Transparency: Extract strength (e.g., 500mg).
- Regulatory: Note if ingredients are banned in major regions or are common allergens. Do NOT say "unsafe", say "Contains X, regulated in Y".

--- IF BEAUTY ---
Act as 'TruthGlow'. Focus on INGREDIENT FUNCTION.
- Classify ingredients: 'Active' (Skin benefit), 'Functional' (Texture/Preservation), 'Sensory' (Smell/Look).
- Usage Context: Is it Leave-on or Rinse-off?
- Regulatory: Check for EU allergens, parabens, sulfates, and provide factual regulatory context.

OUTPUT:
Return strict JSON matching the schema. Only populate the specific data object for the identified category (foodData, medicineData, or beautyData).
`;

export const analyzeImages = async (
  frontImages: string[], 
  backImages: string[],  
  targetLanguage: Language
): Promise<AnalysisResult> => {
  
  const parts = [];

  backImages.forEach(img => {
    const base64Data = img.split(",")[1];
    if (base64Data) parts.push({ inlineData: { mimeType: "image/jpeg", data: base64Data } });
  });

  frontImages.forEach(img => {
    const base64Data = img.split(",")[1];
    if (base64Data) parts.push({ inlineData: { mimeType: "image/jpeg", data: base64Data } });
  });

  parts.push({
    text: `Analyze these images. Target Language: ${targetLanguage}.
    Determine the Category (FOOD, MEDICINE, or BEAUTY) and extract relevant data.`
  });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: parts },
      config: {
        temperature: 0,
        maxOutputTokens: 8192,
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, enum: ["FOOD", "MEDICINE", "BEAUTY"] },
            productName: { type: Type.STRING },
            summary: { type: Type.STRING },
            
            // Food Data
            foodData: {
              type: Type.OBJECT,
              properties: {
                servingSize: { type: Type.STRING },
                sugarPerServingGrams: { type: Type.NUMBER },
                sugarTeaspoons: { type: Type.NUMBER },
                macros: {
                  type: Type.OBJECT,
                  properties: { carbs: { type: Type.NUMBER }, protein: { type: Type.NUMBER }, fat: { type: Type.NUMBER } }
                },
                nutritionPer100g: {
                  type: Type.OBJECT,
                  properties: {
                    energyKJ: { type: Type.NUMBER },
                    sugarGrams: { type: Type.NUMBER },
                    satFatGrams: { type: Type.NUMBER },
                    sodiumMg: { type: Type.NUMBER },
                    fiberGrams: { type: Type.NUMBER },
                    proteinGrams: { type: Type.NUMBER },
                    fruitVegPercent: { type: Type.NUMBER },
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
                      riskLevel: { type: Type.STRING, enum: ["safe", "caution", "avoid"] },
                      bannedIn: { type: Type.ARRAY, items: { type: Type.STRING } },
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
                      verdict: { type: Type.STRING, enum: ["verified", "misleading", "unknown"] },
                    }
                  }
                }
              }
            },

            // Medicine Data
            medicineData: {
              type: Type.OBJECT,
              properties: {
                dosageInfo: { type: Type.STRING },
                storageInstructions: { type: Type.STRING },
                warnings: { type: Type.ARRAY, items: { type: Type.STRING } },
                activeIngredients: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      type: { type: Type.STRING, enum: ["Active"] },
                      role: { type: Type.STRING },
                      description: { type: Type.STRING },
                      regulatoryStatus: { type: Type.STRING },
                    }
                  }
                },
                inactiveIngredients: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      type: { type: Type.STRING, enum: ["Inactive"] },
                      role: { type: Type.STRING },
                      description: { type: Type.STRING },
                      regulatoryStatus: { type: Type.STRING },
                    }
                  }
                }
              }
            },

            // Beauty Data
            beautyData: {
              type: Type.OBJECT,
              properties: {
                usageContext: { type: Type.STRING, enum: ["Leave-on", "Rinse-off", "Unknown"] },
                suitableForSensitiveSkin: { type: Type.BOOLEAN },
                ingredients: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      functionCategory: { type: Type.STRING, enum: ["Active", "Functional", "Sensory"] },
                      description: { type: Type.STRING },
                      regulatoryNote: { type: Type.STRING },
                    }
                  }
                },
                marketingClaims: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      claim: { type: Type.STRING },
                      reality: { type: Type.STRING },
                      verdict: { type: Type.STRING, enum: ["verified", "misleading", "unknown"] },
                    }
                  }
                }
              }
            }
          }
        }
      },
    });

    if (response.text) {
      const rawResult = JSON.parse(response.text) as AnalysisResult;
      
      // Post-processing for Food (Calculations)
      if (rawResult.category === 'FOOD' && rawResult.foodData) {
        const safeSugar = rawResult.foodData.sugarPerServingGrams || 0;
        const safeIngredients = rawResult.foodData.ingredients || [];
        const safeMacros = rawResult.foodData.macros || { carbs: 0, protein: 0, fat: 0 };
        
        const healthScore = calculateHealthScore(safeSugar, safeIngredients, safeMacros);
        
        let nutriScoreResult;
        if (rawResult.foodData.nutritionPer100g) {
          nutriScoreResult = calculateNutriScore(rawResult.foodData.nutritionPer100g);
        } else {
          nutriScoreResult = { score: undefined, reason: "Label did not provide per 100g data." };
        }

        rawResult.foodData.healthScore = healthScore;
        rawResult.foodData.nutriScore = nutriScoreResult.score;
        rawResult.foodData.nutriScoreReason = nutriScoreResult.reason;
      }

      return rawResult;
    }
    throw new Error("No response text generated");
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Failed to analyze product. Please try again with a clearer photo.");
  }
};
