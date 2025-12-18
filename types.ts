
export enum Language {
  ENGLISH = 'English',
  HINDI = 'Hindi',
  TAMIL = 'Tamil',
  TELUGU = 'Telugu',
  KANNADA = 'Kannada',
  MALAYALAM = 'Malayalam',
  BENGALI = 'Bengali',
  MARATHI = 'Marathi',
  GUJARATI = 'Gujarati'
}

export type NutriScore = 'A' | 'B' | 'C' | 'D' | 'E';
export type ProductCategory = 'FOOD' | 'MEDICINE' | 'BEAUTY';

// --- FOOD TYPES ---
export interface IngredientAnalysis {
  originalName: string;
  translatedName: string;
  description: string;
  riskLevel: 'safe' | 'caution' | 'avoid';
  bannedIn?: string[];
}

export interface MarketingClaim {
  claim: string;
  reality: string;
  verdict: 'verified' | 'misleading' | 'unknown';
}

export interface NutritionPer100g {
  energyKJ: number;
  sugarGrams: number;
  fatGrams?: number;      // Added for fallback calculations
  satFatGrams: number;
  carbohydratesGrams?: number; // Added for fallback calculations
  sodiumMg: number;
  fiberGrams: number;
  proteinGrams: number;
  fruitVegPercent: number;
}

// --- MEDICINE TYPES ---
export interface MedicineIngredient {
  name: string;
  type: 'Active' | 'Inactive';
  role: string; // e.g., "Binder", "Preservative", "Pain Reliever"
  description: string; // "Used to hold the tablet together"
  regulatoryStatus?: string; // "Generally recognized as safe", "Banned in..."
}

export interface MedicineAnalysis {
  requiresPrescription: boolean;
  scheduleClassification?: string; // e.g. "Schedule H", "Schedule X", "OTC"
  simpleUse: string; // "Relieves fever" instead of "Antipyretic"
  activeIngredients: MedicineIngredient[];
  inactiveIngredients: MedicineIngredient[]; // Excipients
  dosageInfo: string; // "500mg Paracetamol per tablet"
  storageInstructions?: string;
  warnings?: string[];
}

// --- BEAUTY TYPES ---
export interface BeautyIngredient {
  name: string;
  functionCategory: 'Active' | 'Functional' | 'Sensory'; // Active = Niacinamide, Functional = Emulsifier, Sensory = Fragrance
  description: string; // Simplified for layperson
  riskLevel: 'safe' | 'caution' | 'avoid';
  bannedIn?: string[];
  isKeyIngredient?: boolean;
}

export interface BeautyAnalysis {
  ingredients: BeautyIngredient[];
  usageContext: 'Leave-on' | 'Rinse-off' | 'Unknown';
  marketingClaims: MarketingClaim[];
  suitableForSensitiveSkin: boolean | null;
  // New fields for purchasing decisions
  purchasingConsiderations: string[]; // e.g. "Good for Dry Skin", "Contains Alcohol", "Fragrance-Free"
  starIngredients: string[]; // Names of the hero ingredients
}

// --- MAIN RESULT ---
export interface AnalysisResult {
  category: ProductCategory;
  productName: string;
  summary: string;

  // Specific Data Sections (Only one will be fully populated based on category)
  foodData?: {
    servingSize: string;
    sugarPerServingGrams: number;
    sugarTeaspoons: number;
    ingredients: IngredientAnalysis[];
    claims: MarketingClaim[];
    healthScore: number;
    nutriScore?: NutriScore;
    nutriScoreReason?: string;
    nutritionPer100g?: NutritionPer100g;
    macros: {
      carbs: number;
      protein: number;
      fat: number;
    };
  };

  medicineData?: MedicineAnalysis;
  beautyData?: BeautyAnalysis;
}

export interface AppState {
  language: Language;
  frontImages: string[];
  backImages: string[];
  isAnalyzing: boolean;
  result: AnalysisResult | null;
  error: string | null;
}
