
import React, { useState } from 'react';
import { AnalysisResult, BeautyIngredient } from '../types';
import { Button } from './Button';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Check, Ban, AlertTriangle, Info, HelpCircle, Microscope, Wrench, Palette, Camera, Scan, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface Props {
  result: AnalysisResult;
  hasFrontImage: boolean;
}

export const TruthGlowView: React.FC<Props> = ({ result, hasFrontImage }) => {
  const navigate = useNavigate();
  const [showGlossary, setShowGlossary] = useState(true);
  const beauty = result.beautyData;

  if (!beauty) {
    return (
      <div className="p-8 text-center bg-white min-h-screen flex flex-col items-center justify-center">
        <AlertTriangle className="text-amber-500 mb-4" size={64} />
        <h2 className="text-2xl font-bold mb-2">Analysis Partial</h2>
        <p className="text-gray-500 mb-8 max-w-xs">We identified this as a beauty product, but the text was too blurry or truncated to read the ingredients reliably.</p>
        <Button fullWidth onClick={() => navigate('/scan')}>Try Again with Clearer Photo</Button>
      </div>
    );
  }

  const usageContext = beauty.usageContext || 'Unknown';
  const usageColor = usageContext === 'Leave-on' ? 'bg-purple-100 text-purple-800' : 
                     usageContext === 'Rinse-off' ? 'bg-blue-100 text-blue-800' : 
                     'bg-gray-100 text-gray-800';
  
  const ingredients = Array.isArray(beauty.ingredients) ? beauty.ingredients : [];
  
  const harmfulIngredients = ingredients.filter(i => 
    (i.bannedIn && i.bannedIn.length > 0) || i.riskLevel === 'avoid' || i.riskLevel === 'caution'
  );
  const hasSafetyIssues = harmfulIngredients.length > 0;

  return (
    <div className="bg-[#FFFDF5] min-h-screen pb-10">
      {/* Sticky Header */}
      <div className="bg-white px-4 py-4 shadow-sm flex items-center justify-between sticky top-0 z-30 border-b border-yellow-100">
        <h1 className="text-sm font-bold text-yellow-600 flex items-center gap-2">
           <Sparkles size={16} /> TruthGlow <span className="text-gray-400 font-normal truncate max-w-[150px]">| {result.productName}</span>
        </h1>
      </div>

      <div className="p-4 space-y-6 max-w-lg mx-auto">
        
        {/* Analysis Context Badge */}
        <div className="flex flex-col items-center justify-center gap-1 -mb-2">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm ${hasFrontImage ? 'bg-slate-100 text-slate-600 border-slate-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
            <Scan size={12} />
            <span>Analyzed {hasFrontImage ? 'Front & Back' : 'Back Panel Only'}</span>
          </div>
        </div>

        {/* Product Overview Card */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-yellow-50">
          <div className="flex justify-between items-start mb-2">
            <h2 className="text-2xl font-black text-gray-900 leading-tight">{result.productName}</h2>
            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${usageColor}`}>
               {usageContext}
            </span>
          </div>
          <p className="text-gray-600 text-sm leading-relaxed font-medium">{result.summary}</p>
        </div>

        {/* Truth vs Hype Section */}
        {hasFrontImage && beauty.marketingClaims && beauty.marketingClaims.length > 0 && (
          <section className="bg-white p-5 rounded-2xl shadow-sm border border-yellow-100">
            <h3 className="text-slate-800 font-black text-lg mb-4 flex items-center gap-2">
               <Scan size={20} className="text-yellow-600" /> Truth vs Hype
            </h3>
            <div className="space-y-4">
              {beauty.marketingClaims.map((claim, idx) => (
                <div key={idx} className="border-l-4 border-yellow-100 pl-4 py-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Brand Claim</span>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                      claim.verdict === 'verified' ? 'bg-emerald-100 text-emerald-700' : 
                      claim.verdict === 'misleading' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {claim.verdict}
                    </span>
                  </div>
                  <p className="text-gray-900 font-bold text-sm mb-1">"{claim.claim}"</p>
                  <div className="flex items-start gap-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    {claim.verdict === 'verified' ? <CheckCircle size={14} className="text-emerald-500 mt-0.5 shrink-0" /> : 
                     claim.verdict === 'misleading' ? <XCircle size={14} className="text-rose-500 mt-0.5 shrink-0" /> : 
                     <HelpCircle size={14} className="text-amber-500 mt-0.5 shrink-0" />}
                    <p className="text-xs text-gray-600 leading-snug"><span className="font-bold text-gray-800">Reality:</span> {claim.reality}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Global Safety Alert */}
        {hasSafetyIssues && (
           <div className="bg-rose-600 rounded-2xl p-4 text-white shadow-lg border-b-4 border-rose-800">
             <div className="flex items-start gap-3">
               <Ban size={24} className="shrink-0 mt-1" />
               <div>
                 <h3 className="font-black text-sm uppercase tracking-wider mb-1 text-white">Ingredient Alerts</h3>
                 <p className="text-xs opacity-90 mb-3">Found {harmfulIngredients.length} flagged ingredients (Banned or Potential Irritants).</p>
                 <div className="space-y-2">
                   {harmfulIngredients.map((ing, idx) => (
                     <div key={idx} className="bg-black/20 p-2 rounded-lg text-xs flex justify-between items-center">
                       <span className="font-bold truncate max-w-[70%]">{ing.name}</span>
                       <span className={`px-2 py-0.5 rounded text-[9px] font-black ${ing.riskLevel === 'avoid' ? 'bg-rose-900/50' : 'bg-orange-800/50'}`}>
                         {ing.riskLevel.toUpperCase()}
                       </span>
                     </div>
                   ))}
                 </div>
               </div>
             </div>
           </div>
        )}

        <section className="bg-slate-900 rounded-2xl overflow-hidden shadow-xl border-b-4 border-slate-700">
          <button 
            onClick={() => setShowGlossary(!showGlossary)}
            className="w-full p-4 flex items-center justify-between text-white"
          >
            <div className="flex items-center gap-2">
              <HelpCircle size={20} className="text-yellow-400" />
              <span className="font-black text-xs uppercase tracking-widest">How to read your label</span>
            </div>
            <div className={`transition-transform duration-300 ${showGlossary ? 'rotate-180' : ''}`}>
               <Info size={16} className="opacity-50" />
            </div>
          </button>

          {showGlossary && (
            <div className="px-4 pb-5 space-y-4">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0 border border-emerald-500/30">
                  <Microscope size={18} className="text-emerald-400" />
                </div>
                <div>
                  <h4 className="text-emerald-400 font-black text-[10px] uppercase tracking-wider">Actives (The "Workers")</h4>
                  <p className="text-[11px] text-slate-300 leading-snug">Ingredients like Retinol or Vitamin C that fix problems.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center shrink-0 border border-blue-500/30">
                  <Wrench size={18} className="text-blue-400" />
                </div>
                <div>
                  <h4 className="text-blue-400 font-black text-[10px] uppercase tracking-wider">Functionals (The "Helpers")</h4>
                  <p className="text-[11px] text-slate-300 leading-snug">The product base, texture, and preservatives.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-xl bg-pink-500/20 flex items-center justify-center shrink-0 border border-pink-500/30">
                  <Palette size={18} className="text-pink-400" />
                </div>
                <div>
                  <h4 className="text-pink-400 font-black text-[10px] uppercase tracking-wider">Sensory (The "Fancy Stuff")</h4>
                  <p className="text-[11px] text-slate-300 leading-snug">Fragrance, colors, or shimmer.</p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Quick Insights */}
        {beauty.purchasingConsiderations && beauty.purchasingConsiderations.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {beauty.purchasingConsiderations.map((item, idx) => (
              <span key={idx} className="bg-yellow-100 text-yellow-800 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase border border-yellow-200 shadow-sm flex items-center gap-1.5">
                <Check size={12} /> {item}
              </span>
            ))}
          </div>
        )}

        {/* Ingredient Breakdown */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-gray-800 font-black text-lg">Ingredient Decoder</h3>
            <span className="text-[10px] font-black text-gray-400 uppercase">{ingredients.length} items detected</span>
          </div>

          <div className="space-y-3">
            {ingredients.length > 0 ? ingredients.map((ing, idx) => {
              const cat = (ing.functionCategory || "Functional").toLowerCase();
              const catColor = cat === 'active' ? 'border-l-emerald-500' : 
                               cat === 'sensory' ? 'border-l-pink-500' : 'border-l-blue-400';
              
              const icon = cat === 'active' ? <Microscope size={12} /> : 
                           cat === 'sensory' ? <Palette size={12} /> : <Wrench size={12} />;
              
              return (
                <div key={idx} className={`bg-white p-4 rounded-xl border border-gray-100 border-l-4 shadow-sm ${catColor} ${ing.riskLevel === 'avoid' ? 'bg-rose-50/50' : ing.riskLevel === 'caution' ? 'bg-orange-50/30' : ''}`}>
                  <div className="flex justify-between items-start mb-1">
                    <h4 className={`font-black text-sm ${ing.riskLevel === 'avoid' ? 'text-rose-700' : ing.riskLevel === 'caution' ? 'text-orange-700' : 'text-gray-900'}`}>{ing.name}</h4>
                    <span className={`flex items-center gap-1 text-[9px] font-black uppercase tracking-tighter px-2 py-0.5 rounded shadow-sm
                      ${cat === 'active' ? 'bg-emerald-50 text-emerald-700' : 
                        cat === 'sensory' ? 'bg-pink-50 text-pink-700' : 'bg-blue-50 text-blue-700'}
                    `}>
                      {icon} {ing.functionCategory}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-gray-500 leading-snug">{ing.description}</p>
                  
                  {ing.bannedIn && ing.bannedIn.length > 0 && (
                    <div className="mt-2 text-[10px] font-black text-rose-600 flex items-center gap-1 bg-rose-50 p-1.5 rounded">
                      <Ban size={10} /> BANNED IN: {ing.bannedIn.join(', ')}
                    </div>
                  )}
                  {ing.riskLevel === 'caution' && !ing.bannedIn && (
                    <div className="mt-2 text-[10px] font-black text-orange-600 flex items-center gap-1 bg-orange-50 p-1.5 rounded">
                      <AlertCircle size={10} /> POTENTIAL IRRITANT
                    </div>
                  )}
                </div>
              );
            }) : (
              <div className="p-10 text-center text-gray-400 bg-white rounded-2xl border border-dashed flex flex-col items-center gap-3">
                <Scan className="opacity-20" size={48} />
                <p className="text-sm">No list detected.</p>
              </div>
            )}
          </div>
        </section>

        <Button fullWidth variant="outline" onClick={() => navigate('/scan')}>Scan Another</Button>
      </div>
    </div>
  );
};
