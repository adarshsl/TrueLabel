
import React, { useRef, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Share2, AlertTriangle, CheckCircle, Info, Ban, AlertCircle, Loader2, Camera } from 'lucide-react';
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

  // Calculate totals and prepare data
  const totalMacros = food.macros.protein + food.macros.fat + food.macros.carbs;
  
  const macroData = [
    { name: t('protein'), value: food.macros.protein, color: '#10b981' }, 
    { name: t('fat'), value: food.macros.fat, color: '#f59e0b' },     
    { name: t('carbs'), value: food.macros.carbs, color: '#ef4444' },   
  ].filter(d => d.value > 0);

  const getHealthScoreColor = (score: number) => {
    if (score === 0) return 'text-gray-600 bg-gray-100';
    if (score >= 70) return 'text-emerald-600 bg-emerald-50';
    if (score >= 40) return 'text-orange-600 bg-orange-50';
    return 'text-rose-600 bg-rose-50';
  };

  const nutriScoreColors: Record<NutriScore, string> = {
    'A': 'bg-emerald-600',
    'B': 'bg-emerald-500',
    'C': 'bg-yellow-400',
    'D': 'bg-orange-500',
    'E': 'bg-rose-600',
  };

  const nutriScoreTextColors: Record<NutriScore, string> = {
    'A': 'text-emerald-700',
    'B': 'text-emerald-600',
    'C': 'text-yellow-600',
    'D': 'text-orange-600',
    'E': 'text-rose-600',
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
        await navigator.share({ files: [file], title: `TruthBite: ${result.productName}`, text: `Analyzed with TruthBite.` });
      } else {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `truthbite_${cleanName}.png`;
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
      
      {/* Header specific to TruthBite */}
      <div className="bg-white px-4 py-4 shadow-sm flex items-center justify-between sticky top-0 z-30 border-b border-red-50">
        <h1 className="text-sm font-bold text-red-600 flex items-center gap-2">
           TruthBite <span className="text-gray-400 font-normal">| {result.productName}</span>
        </h1>
        <button onClick={handleShare} disabled={isSharing} className="bg-green-500 text-white p-2 rounded-full shadow-sm">
          {isSharing ? <Loader2 size={16} className="animate-spin" /> : <Share2 size={16} />}
        </button>
      </div>

      <div className="p-4 space-y-6 max-w-lg mx-auto">
        
        {/* Nutri-Score */}
        {food.nutriScore && (
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                {(['A', 'B', 'C', 'D', 'E'] as NutriScore[]).map((score) => (
                    <div key={score} className={`w-8 h-8 flex items-center justify-center font-black text-white rounded-md transition-all ${food.nutriScore === score ? nutriScoreColors[score] + ' scale-125 z-10 shadow-lg' : 'bg-gray-200 opacity-30 text-xs'}`}>
                    {score}
                    </div>
                ))}
                </div>
                <div className="text-right">
                    <p className="text-[10px] uppercase font-bold text-gray-400">{t('nutriScore')}</p>
                    <p className={`text-lg font-bold leading-none ${nutriScoreTextColors[food.nutriScore]}`}>{food.nutriScore} Grade</p>
                </div>
            </div>
          </div>
        )}

        {/* Health Score */}
        <div className={`p-4 rounded-2xl flex items-center justify-between shadow-sm border border-transparent ${getHealthScoreColor(food.healthScore)}`}>
           {food.healthScore > 0 ? (
             <>
                <div>
                  <span className="text-xs uppercase font-bold tracking-wider opacity-80">{t('healthScore')}</span>
                  <h2 className="text-3xl font-bold">{food.healthScore}/100</h2>
                </div>
                <div className="text-right max-w-[60%]"><p className="text-sm font-medium leading-tight">{result.summary}</p></div>
             </>
           ) : (
             <div className="flex items-center gap-3"><AlertTriangle size={32} /> <div><h2 className="text-xl font-bold">{t('dataMissing')}</h2></div></div>
           )}
        </div>

        <section>
          <SugarMeter teaspoons={food.sugarTeaspoons} grams={food.sugarPerServingGrams} />
        </section>

        {/* Macro Chart */}
        <section className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
           <h3 className="text-gray-800 font-bold text-lg mb-4">{t('macroTitle')}</h3>
           <div className="flex flex-col sm:flex-row items-center gap-6">
             <div className="h-48 w-48 relative shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={macroData} innerRadius={40} outerRadius={70} paddingAngle={5} dataKey="value" stroke="none">
                      {macroData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
             </div>
             <div className="w-full">
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-gray-100">
                    {macroData.map((entry) => (
                      <tr key={entry.name}>
                        <td className="px-4 py-2"><div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></div>{entry.name}</div></td>
                        <td className="px-4 py-2 text-right">{entry.value}g</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             </div>
           </div>
        </section>

        {/* Ingredients */}
        <section>
          <h3 className="text-gray-800 font-bold text-lg mb-3">{t('ingredientsTitle')}</h3>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            {food.ingredients.map((ing, idx) => (
              <div key={idx} className={`p-4 border-b border-gray-100 ${ing.riskLevel === 'avoid' ? 'bg-rose-50/50' : ''}`}>
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-bold text-gray-900">{ing.translatedName}</h4>
                  {ing.riskLevel !== 'safe' && <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${ing.riskLevel === 'avoid' ? 'bg-rose-100 text-rose-700' : 'bg-orange-100 text-orange-700'}`}>{ing.riskLevel}</span>}
                </div>
                <p className="text-sm text-gray-600">{ing.description}</p>
              </div>
            ))}
          </div>
        </section>
        
        <Button fullWidth variant="outline" onClick={() => navigate('/scan')}>{t('scanAnother')}</Button>
      </div>
    </div>
  );
};
