
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Info, Table, ShieldCheck, Pill, Sparkles, Utensils, Scan, AlertTriangle } from 'lucide-react';

export const MethodologyPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'food' | 'medicine' | 'beauty'>('food');

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <div className="bg-white px-4 py-4 shadow-sm flex items-center sticky top-0 z-20">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-600">
          <ChevronLeft />
        </button>
        <h1 className="text-lg font-bold ml-2">How We Analyze</h1>
      </div>

      <div className="flex-1 p-6 max-w-2xl mx-auto w-full text-gray-800 space-y-8">
        
        <section>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Transparency First</h2>
          <p className="text-gray-600 leading-relaxed mb-6">
            TrueLabel uses a <strong>Hybrid Truth Engine</strong>. We use AI only to read the label (extraction). 
            All risk assessments, scoring, and classifications are performed by <strong>strict, open-source code algorithms</strong> to ensure consistency.
          </p>
        </section>

        {/* Brand Tabs */}
        <div className="flex p-1 bg-gray-200 rounded-xl mb-6 shadow-inner">
           <button 
             onClick={() => setActiveTab('food')}
             className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'food' ? 'bg-white shadow-sm text-red-600' : 'text-gray-500 hover:text-gray-700'}`}
           >
             <Utensils size={14} /> TruthBite
           </button>
           <button 
             onClick={() => setActiveTab('medicine')}
             className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'medicine' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
           >
             <Pill size={14} /> TruthDose
           </button>
           <button 
             onClick={() => setActiveTab('beauty')}
             className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'beauty' ? 'bg-white shadow-sm text-yellow-600' : 'text-gray-500 hover:text-gray-700'}`}
           >
             <Sparkles size={14} /> TruthGlow
           </button>
        </div>

        {/* FOOD CONTENT */}
        {activeTab === 'food' && (
          <div className="space-y-8 animate-fadeIn">
            <section className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                1. Health Score (0-100)
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Our primary score penalizes ingredient quality and hidden industrial processing.
              </p>
              <ul className="space-y-3 text-sm">
                <li className="flex gap-3"><span className="font-bold text-emerald-600 whitespace-nowrap">100 pts</span><span>Starting Base Score.</span></li>
                <li className="flex gap-3"><span className="font-bold text-rose-500 whitespace-nowrap">-3.5 pts</span><span>Per gram of sugar in a single serving.</span></li>
                <li className="flex gap-3"><span className="font-bold text-rose-500 whitespace-nowrap">-30 pts</span><span>If the 1st ingredient is Sugar, Refined Flour, or Palm Oil.</span></li>
                <li className="flex gap-3"><span className="font-bold text-rose-500 whitespace-nowrap">-25 pts</span><span>Per ingredient <strong>Banned</strong> in major global regions.</span></li>
                <li className="flex gap-3"><span className="font-bold text-orange-500 whitespace-nowrap">-15 pts</span><span>Per "Caution" additive (artificial sweeteners, select preservatives).</span></li>
              </ul>
            </section>

            <section className="bg-white p-6 rounded-2xl border border-blue-50 shadow-sm">
              <h3 className="text-xl font-bold text-blue-900 mb-4 flex items-center gap-2">
                2. Truth vs Hype (Claims)
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                When you upload the front of the pack, we evaluate brand promises against the back-of-pack reality.
              </p>
              <div className="grid gap-3">
                <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100">
                  <h4 className="text-xs font-black text-emerald-700 uppercase mb-1">Verified</h4>
                  <p className="text-xs text-emerald-800">Claim matches the technical data (e.g. "Real Fruit" and fruit is a top ingredient).</p>
                </div>
                <div className="bg-rose-50 p-3 rounded-lg border border-rose-100">
                  <h4 className="text-xs font-black text-rose-700 uppercase mb-1">Misleading</h4>
                  <p className="text-xs text-rose-800">Claim is technically true but hides a bigger issue (e.g. "No Added Sugar" but contains high-calorie fruit concentrates).</p>
                </div>
              </div>
            </section>

            <section className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-2">3. Nutri-Score (A–E)</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Uses the standard European algorithm (FSA/Santé Publique France) weighing Energy, Sat Fat, Sugar, and Salt against Protein, Fiber, and Fruit/Veg content per 100g.
              </p>
            </section>
          </div>
        )}

        {/* MEDICINE CONTENT */}
        {activeTab === 'medicine' && (
          <div className="space-y-8 animate-fadeIn">
            <section className="bg-white p-6 rounded-2xl border border-blue-100 shadow-sm">
              <h3 className="text-xl font-bold text-blue-900 mb-4">Clinical Transparency</h3>
              <p className="text-sm text-gray-600 mb-4">
                TruthDose is a translation layer between pharmaceutical jargon and consumer understanding. We never provide medical advice.
              </p>
              
              <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                  <h4 className="font-bold text-blue-800 text-sm mb-2">Excipient Decoding</h4>
                  <p className="text-xs text-blue-700 leading-relaxed">
                    We separate <strong>Active Ingredients</strong> (the drug) from <strong>Inactive Ingredients</strong> (excipients). We flag excipients that are common allergens (like lactose) or restricted in certain markets.
                  </p>
                </div>

                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                  <h4 className="font-bold text-blue-800 text-sm mb-2">Safety Classification</h4>
                  <p className="text-xs text-blue-700 leading-relaxed">
                    Our code identifies standard regulatory schedules (e.g. Schedule H, OTC) based on API concentration and local pharmacy guidelines.
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* BEAUTY CONTENT */}
        {activeTab === 'beauty' && (
           <div className="space-y-8 animate-fadeIn">
             <section className="bg-white p-6 rounded-2xl border border-yellow-100 shadow-sm">
               <h3 className="text-xl font-bold text-yellow-900 mb-4">The INCI Decoder</h3>
               <p className="text-sm text-gray-600 mb-4">
                 Beauty ingredients (INCI list) are sorted by their biological and chemical purpose, not just the marketing name.
               </p>

               <div className="grid gap-4">
                 <div className="border-l-4 border-emerald-500 pl-4 py-1 bg-emerald-50/30 rounded-r-lg">
                   <h4 className="font-bold text-emerald-800 text-sm">Active</h4>
                   <p className="text-xs text-gray-600">Ingredients that treat skin concerns (e.g., Peptides, Retinol, Acids). We check if these are in high enough concentration to be effective.</p>
                 </div>
                 <div className="border-l-4 border-blue-400 pl-4 py-1 bg-blue-50/30 rounded-r-lg">
                   <h4 className="font-bold text-blue-800 text-sm">Functional</h4>
                   <p className="text-xs text-gray-600">The structure. Emulsifiers, preservatives, and solvents that keep the product stable and safe from bacteria.</p>
                 </div>
                 <div className="border-l-4 border-pink-400 pl-4 py-1 bg-pink-50/30 rounded-r-lg">
                   <h4 className="font-bold text-pink-800 text-sm">Sensory</h4>
                   <p className="text-xs text-gray-600">Aesthetics only. Dyes, fragrances, and shimmers. These are most likely to cause irritation for sensitive skin.</p>
                 </div>
               </div>
             </section>

             <section className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
               <h3 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
                 Truth vs Hype (Verification)
               </h3>
               <p className="text-sm text-gray-600 leading-relaxed">
                 Brands often market "Hero Ingredients" (like Aloe Vera) even if they are at the very bottom of the list. TruthGlow checks:
               </p>
               <ul className="mt-3 space-y-2 text-xs text-gray-500">
                 <li className="flex gap-2"><span>•</span><span><strong>Concentration Check:</strong> Is the marketed ingredient in the first 1/3 of the list?</span></li>
                 <li className="flex gap-2"><span>•</span><span><strong>Risk Cross-check:</strong> Does a "For Sensitive Skin" claim conflict with the presence of Alcohol or Fragrance?</span></li>
               </ul>
             </section>
           </div>
        )}

        <div className="bg-slate-900 p-6 rounded-2xl text-[10px] text-slate-400 text-center flex flex-col items-center gap-2">
           <AlertTriangle size={16} className="text-amber-500" />
           <p className="max-w-xs">
             TrueLabel is an educational tool. Analysis is based on OCR extraction which can occasionally fail. Always read the physical label before consumption or use.
           </p>
        </div>
      </div>
    </div>
  );
};
