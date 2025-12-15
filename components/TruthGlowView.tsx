
import React from 'react';
import { AnalysisResult } from '../types';
import { Button } from './Button';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Droplets, ShieldAlert, Check } from 'lucide-react';

interface Props {
  result: AnalysisResult;
}

export const TruthGlowView: React.FC<Props> = ({ result }) => {
  const navigate = useNavigate();
  const beauty = result.beautyData;

  if (!beauty) return <div>No beauty data found.</div>;

  const usageColor = beauty.usageContext === 'Leave-on' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800';

  return (
    <div className="bg-[#FFFDF5] min-h-screen pb-10">
      {/* Header */}
      <div className="bg-white px-4 py-4 shadow-sm flex items-center justify-between sticky top-0 z-30 border-b border-yellow-100">
        <h1 className="text-sm font-bold text-yellow-600 flex items-center gap-2">
           <Sparkles size={16} /> TruthGlow <span className="text-gray-400 font-normal">| {result.productName}</span>
        </h1>
      </div>

      <div className="p-4 space-y-6 max-w-lg mx-auto">
        
        {/* Context Badge */}
        <div className="flex gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${usageColor}`}>
             {beauty.usageContext || 'Unknown Context'}
          </span>
          {beauty.suitableForSensitiveSkin && (
             <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-emerald-100 text-emerald-800 flex items-center gap-1">
               <Check size={12} /> Sensitive Friendly
             </span>
          )}
        </div>

        {/* Summary */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">What's inside?</h2>
          <p className="text-gray-600 leading-relaxed">{result.summary}</p>
        </div>

        {/* Ingredients Breakdown */}
        <div className="space-y-6">
          
          {/* Loop through categories */}
          {(['Active', 'Functional', 'Sensory'] as const).map(category => {
            const items = beauty.ingredients.filter(i => i.functionCategory === category);
            if (items.length === 0) return null;

            let colorClass = "";
            let title = "";
            if (category === 'Active') { colorClass = "border-l-4 border-l-emerald-400"; title = "Actives (The Workers)"; }
            if (category === 'Functional') { colorClass = "border-l-4 border-l-blue-400"; title = "Functional (The Base)"; }
            if (category === 'Sensory') { colorClass = "border-l-4 border-l-pink-400"; title = "Sensory (Look & Smell)"; }

            return (
              <section key={category}>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">{title}</h3>
                <div className="space-y-3">
                  {items.map((ing, idx) => (
                    <div key={idx} className={`bg-white p-4 rounded-r-xl shadow-sm ${colorClass}`}>
                       <h4 className="font-bold text-gray-900">{ing.name}</h4>
                       <p className="text-sm text-gray-600 mt-1">{ing.description}</p>
                       {ing.regulatoryNote && (
                         <div className="mt-2 flex items-start gap-2 bg-gray-50 p-2 rounded text-xs text-gray-700">
                           <ShieldAlert size={14} className="mt-0.5 shrink-0 text-gray-400" />
                           {ing.regulatoryNote}
                         </div>
                       )}
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <Button fullWidth variant="outline" onClick={() => navigate('/scan')}>Scan Another</Button>
      </div>
    </div>
  );
};
