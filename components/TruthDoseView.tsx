
import React from 'react';
import { AnalysisResult } from '../types';
import { Button } from './Button';
import { useNavigate } from 'react-router-dom';
import { Pill, ShieldCheck, AlertCircle, Microscope } from 'lucide-react';

interface Props {
  result: AnalysisResult;
}

export const TruthDoseView: React.FC<Props> = ({ result }) => {
  const navigate = useNavigate();
  const med = result.medicineData;

  if (!med) return <div>No medicine data found.</div>;

  return (
    <div className="bg-slate-50 min-h-screen pb-10">
      {/* Header */}
      <div className="bg-white px-4 py-4 shadow-sm flex items-center justify-between sticky top-0 z-30 border-b border-blue-100">
        <h1 className="text-sm font-bold text-blue-700 flex items-center gap-2">
           <Pill size={16} /> TruthDose <span className="text-gray-400 font-normal">| {result.productName}</span>
        </h1>
      </div>

      <div className="p-4 space-y-6 max-w-lg mx-auto">
        
        {/* Summary Card */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-blue-100">
          <div className="flex items-start gap-3">
            <Microscope className="text-blue-500 mt-1" size={24} />
            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-1">Ingredient Insight</h2>
              <p className="text-slate-600 text-sm leading-relaxed">{result.summary}</p>
            </div>
          </div>
        </div>

        {/* Dosage Info */}
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-start gap-3">
          <InfoIcon className="text-blue-600 mt-0.5 shrink-0" size={18} />
          <div>
            <h3 className="font-bold text-blue-800 text-sm mb-1">Dosage Transparency</h3>
            <p className="text-blue-700 text-sm">{med.dosageInfo}</p>
          </div>
        </div>

        {/* Active Ingredients */}
        <section>
          <h3 className="text-slate-800 font-bold text-lg mb-3 flex items-center gap-2">
            <ShieldCheck className="text-emerald-500" size={20} /> Active Ingredients (API)
          </h3>
          <div className="space-y-3">
            {med.activeIngredients.map((ing, idx) => (
              <div key={idx} className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm">
                <h4 className="font-bold text-slate-900 text-lg">{ing.name}</h4>
                <p className="text-emerald-700 text-xs font-bold uppercase mb-2">{ing.role}</p>
                <p className="text-slate-600 text-sm">{ing.description}</p>
                {ing.regulatoryStatus && (
                  <div className="mt-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
                    <span className="font-semibold">Note:</span> {ing.regulatoryStatus}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Inactive Ingredients (Excipients) */}
        <section>
          <h3 className="text-slate-800 font-bold text-lg mb-3 flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">i</div>
            Inactive Ingredients (Excipients)
          </h3>
          <p className="text-xs text-slate-500 mb-3 ml-1">Substances used for binding, coating, or preserving.</p>
          
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
            {med.inactiveIngredients.map((ing, idx) => (
              <div key={idx} className="p-4">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-semibold text-slate-800">{ing.name}</h4>
                  <span className="bg-slate-100 text-slate-600 text-[10px] px-2 py-1 rounded-full font-bold uppercase">{ing.role}</span>
                </div>
                <p className="text-sm text-slate-600 mb-2">{ing.description}</p>
                {ing.regulatoryStatus && (
                   <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded-lg inline-block">
                     {ing.regulatoryStatus}
                   </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Warnings */}
        {med.warnings && med.warnings.length > 0 && (
          <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl">
             <h3 className="text-amber-800 font-bold text-sm mb-2 flex items-center gap-2">
               <AlertCircle size={16} /> Standard Warnings
             </h3>
             <ul className="list-disc list-inside text-sm text-amber-700 space-y-1">
               {med.warnings.map((w, i) => <li key={i}>{w}</li>)}
             </ul>
          </div>
        )}

        <Button fullWidth variant="outline" onClick={() => navigate('/scan')}>Scan Another</Button>
      </div>
    </div>
  );
};

const InfoIcon = ({className, size}: {className?: string, size?: number}) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
);
