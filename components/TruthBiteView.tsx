
import React, { useRef, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Share2, AlertTriangle, CheckCircle, Info, Ban, AlertCircle, Loader2, Camera, Scan, XCircle, HelpCircle } from 'lucide-react';
import html2canvas from 'html2canvas';
import { AnalysisResult, NutriScore } from '../types';
import { SugarMeter } from './SugarMeter';
import { Button } from './Button';
import { ShareCard } from './ShareCard';
import { useLanguage } from '../contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';

interface Props {
  result: AnalysisResult;
  hasFrontImage: boolean;
}

export const TruthBiteView: React.FC<Props> = ({ result, hasFrontImage }) => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const shareCardRef = useRef<HTMLDivElement>(null);
  const [isSharing, setIsSharing] = useState(false);
  
  const food = result.foodData;
  if (!food) return <div>No food data found.</div>;

  const riskyIngredients = food.ingredients ? food.ingredients.filter(i => i.riskLevel === 'avoid' || i.riskLevel === 'caution' || (i.bannedIn && i.bannedIn.length > 0)) : [];
  const bannedIngredients = riskyIngredients.filter(i => i.bannedIn && i.bannedIn.length > 0);
  const hasRisks = riskyIngredients.length > 0;

  const safeMacros = food.macros || { protein: 0, fat: 0, carbs: 0 };
  const totalMacros = safeMacros.protein + safeMacros.fat + safeMacros.carbs;
  
  const macroData = [
    { name: t('protein'), value: safeMacros.protein, color: '#10b981' }, 
    { name: t('fat'), value: safeMacros.fat, color: '#f59e0b' },     
    { name: t('carbs'), value: safeMacros.carbs, color: '#ef4444' },   
  ].filter(d => d.value > 0);

  const getHealthScoreColor = (score: number) => {
    if (score === 0) return 'text-gray-600 bg-gray-100';
    if (score >= 70) return 'text-emerald-600 bg-emerald-50';
    if (score >= 40) return 'text-orange-600 bg-orange-50';
    return 'text-rose-600 bg-rose-50';
  };

  const nutriScoreColors: Record<string, string> = {
    'A': 'bg-emerald-600',
    'B': 'bg-emerald-500',
    'C': 'bg-yellow-400',
    'D': 'bg-orange-500',
    'E': 'bg-rose-600',
  };

  const nutriScoreTextColors: Record<string, string> = {
    'A': 'text-emerald-700',
    'B': 'text-emerald-600',
    'C': 'text-yellow-600',
    'D': 'text-orange-600',
    'E': 'text-rose-600',
  };

  const nutriScoreInfo: Record<string, { label: string; description: string }> = {
    'A': { label: 'Very Healthy', description: 'Highest nutritional quality. Great for daily consumption.' },
    'B': { label: 'Healthy', description: 'Good nutritional quality. A solid choice.' },
    'C': { label: 'Average', description: 'Acceptable in moderation, but check sugar/fat levels.' },
    'D': { label: 'Low Quality', description: 'Lower nutritional quality. Best enjoyed occasionally.' },
    'E': { label: 'Poor Quality', description: 'High in calories, sugar, or fat. Limit significantly.' },
  };

  const handleShare = async () => {
    if (!shareCardRef.current || isSharing) return;
    setIsSharing(true);
    try {
      const canvas = await html2canvas(shareCardRef.current, { scale: 2, backgroundColor: '#FDFBF7', useCORS: true, logging: false });
      const dataUrl = canvas.toDataURL('image/png');
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const cleanName = result.productName.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase().substring(0, 20);
      const file = new File([blob], `truthbite_${cleanName}.png`, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: `TrueLabel Report: ${result.productName}`, text: `Analyzed with TrueLabel.` });
      } else {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `truelabel_${cleanName}.png`;
        link.click();
      }
    } catch (error) {
      alert("Could not share.");
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="bg-[#FDFBF7] min-h-screen">
      <ShareCard ref={shareCardRef} result={result} />
      
      <div className="bg-white px-4 py-4 shadow-sm flex items-center justify-between sticky top-0 z-30 border-b border-red-50">
        <h1 className="text-sm font-bold text-red-600 flex items-center gap-2">
           TruthBite <span className="text-gray-400 font-normal truncate max-w-[150px]">| {result.productName}</span>
        </h1>
        <button onClick={handleShare} disabled={isSharing} className="bg-green-500 text-white p-2 rounded-full shadow-sm">
          {isSharing ? <Loader2 size={16} className="animate-spin" /> : <Share2 size={16} />}
        </button>
      </div>

      <div className="p-4 space-y-6 max-w-lg mx-auto">
        
        <div className="flex flex-col items-center justify-center gap-1 -mb-2">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm ${hasFrontImage ? 'bg-slate-100 text-slate-600 border-slate-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
            <Scan size={12} />
            <span>{t('analyzed')} {hasFrontImage ? t('frontAndBack') : t('backOnly')}</span>
          </div>
          {!hasFrontImage && (
             <p className="text-[10px] text-gray-400 italic">{t('uploadFrontTip')}</p>
          )}
        </div>

        {/* Health Score Banner */}
        <div className={`p-5 rounded-2xl flex flex-col gap-3 shadow-sm border border-transparent ${getHealthScoreColor(food.healthScore)}`}>
           <div className="flex justify-between items-start">
              <div>
                <span className="text-xs uppercase font-black tracking-widest opacity-60">{t('healthScore')}</span>
                <h2 className="text-4xl font-black">{food.healthScore}/100</h2>
              </div>
              <div className="bg-white/50 p-2 rounded-lg">
                 <AlertCircle size={24} className="opacity-40" />
              </div>
           </div>
           <p className="text-sm font-semibold leading-relaxed">{result.summary}</p>
        </div>

        {/* Truth vs Hype Section */}
        {hasFrontImage && food.claims && food.claims.length > 0 && (
          <section className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-gray-800 font-black text-lg mb-4 flex items-center gap-2">
               <Scan size={20} className="text-blue-500" /> Truth vs Hype
            </h3>
            <div className="space-y-4">
              {food.claims.map((claim, idx) => (
                <div key={idx} className="border-l-4 border-gray-100 pl-4 py-1">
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

        {/* Nutri-Score Section */}
        {food.nutriScore && nutriScoreInfo[food.nutriScore] && (
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1">
                {(['A', 'B', 'C', 'D', 'E']).map((score) => (
                    <div 
                    key={score}
                    className={`
                        w-8 h-8 flex items-center justify-center font-black text-white rounded-md transition-all
                        ${food.nutriScore === score ? nutriScoreColors[score] + ' scale-125 z-10 shadow-lg' : 'bg-gray-200 opacity-30 text-xs'}
                    `}
                    >
                    {score}
                    </div>
                ))}
                </div>
                <div className="text-right">
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wide">{t('nutriScore')}</p>
                    <p className={`text-lg font-bold leading-none ${nutriScoreTextColors[food.nutriScore]}`}>
                        {nutriScoreInfo[food.nutriScore].label}
                    </p>
                </div>
            </div>
            
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <p className="text-sm text-gray-700 leading-snug">
                    <span className="font-semibold">Verdict:</span> {nutriScoreInfo[food.nutriScore].description}
                </p>
            </div>
          </div>
        )}

        <section>
          <SugarMeter teaspoons={food.sugarTeaspoons} grams={food.sugarPerServingGrams} />
        </section>

        {/* Risky Ingredients Highlight */}
        {hasRisks && (
          <section className="bg-rose-50 border-2 border-rose-200 p-5 rounded-2xl shadow-sm">
             <h3 className="text-rose-800 font-black text-lg mb-3 flex items-center gap-2">
               <AlertTriangle size={20} /> Ingredient Red Flags
             </h3>
             <div className="space-y-3">
               {riskyIngredients.map((ing, idx) => (
                 <div key={idx} className="bg-white/80 p-3 rounded-xl border border-rose-100 flex items-start gap-3">
                   <div className={`p-1.5 rounded-full ${ing.riskLevel === 'avoid' ? 'bg-rose-100 text-rose-600' : 'bg-orange-100 text-orange-600'}`}>
                      {ing.bannedIn ? <Ban size={16} /> : <AlertCircle size={16} />}
                   </div>
                   <div>
                     <p className="font-bold text-slate-900 text-sm">{ing.translatedName || ing.originalName}</p>
                     <p className="text-xs text-slate-500 mt-0.5">{ing.description}</p>
                     {ing.bannedIn && (
                       <p className="text-[10px] font-black text-rose-600 uppercase mt-1">Banned in: {ing.bannedIn.join(', ')}</p>
                     )}
                   </div>
                 </div>
               ))}
             </div>
          </section>
        )}

        <section className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
           <h3 className="text-gray-800 font-bold text-lg mb-4">{t('macroTitle')}</h3>
           
           {macroData.length > 0 ? (
             <div className="flex flex-col sm:flex-row items-center gap-6">
               <div className="h-48 w-48 relative shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={macroData}
                        innerRadius={40}
                        outerRadius={70}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {macroData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
               </div>

               <div className="w-full">
                  <div className="overflow-hidden border border-gray-100 rounded-xl">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 text-gray-500 font-medium">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs uppercase tracking-wider">Macro</th>
                          <th className="px-4 py-2 text-right text-xs uppercase tracking-wider">Qty</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {macroData.map((entry) => {
                          const percent = totalMacros > 0 ? (entry.value / totalMacros) * 100 : 0;
                          return (
                            <tr key={entry.name}>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: entry.color }}></div>
                                  <span className="text-gray-700 font-medium">{entry.name}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-right text-gray-600">
                                {entry.value}g ({percent.toFixed(0)}%)
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
               </div>
             </div>
           ) : (
             <div className="text-center py-8 text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                <p>No macro data available for this product.</p>
             </div>
           )}
           
           <p className="text-xs text-gray-400 mt-4 text-center sm:text-left">{t('perServing')} ({food.servingSize})</p>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-gray-800 font-bold text-lg">{t('ingredientsTitle')}</h3>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            {food.ingredients && food.ingredients.length > 0 ? food.ingredients.map((ing, idx) => (
              <div 
                key={idx} 
                className={`p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors ${ing.riskLevel === 'avoid' ? 'bg-rose-50/50' : ing.riskLevel === 'caution' ? 'bg-orange-50/30' : ''}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <h4 className={`font-bold ${ing.riskLevel === 'avoid' ? 'text-rose-700' : ing.riskLevel === 'caution' ? 'text-orange-700' : 'text-gray-900'}`}>
                    {ing.translatedName || ing.originalName}
                  </h4>
                  {ing.riskLevel !== 'safe' && (
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase
                      ${ing.riskLevel === 'avoid' ? 'bg-rose-100 text-rose-700' : 'bg-orange-100 text-orange-700'}
                    `}>
                      {ing.riskLevel}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {ing.description}
                </p>
              </div>
            )) : (
              <div className="p-8 text-center text-gray-400">
                No ingredient data found.
              </div>
            )}
          </div>
        </section>
        
        <Button fullWidth variant="outline" onClick={() => navigate('/scan')}>{t('scanAnother')}</Button>
      </div>
    </div>
  );
};
