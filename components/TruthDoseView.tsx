
import React from 'react';
import { AnalysisResult } from '../types';
import { Button } from './Button';
import { useNavigate } from 'react-router-dom';
import { Pill, ShieldCheck, AlertCircle, FileText, Activity, Layers, CheckCircle } from 'lucide-react';

interface Props {
  result: AnalysisResult;
}

export const TruthDoseView: React.FC<Props> = ({ result }) => {
  const navigate = useNavigate();
  const med = result.medicineData;

  if (!med) return <div className="p-8 text-center">Medicine data unavailable.</div>;

  const activeIngredients = Array.isArray(med.activeIngredients) ? med.activeIngredients : [];
  const inactiveIngredients = Array.isArray(med.inactiveIngredients) ? med.inactiveIngredients : [];
  const warnings = Array.isArray(med.warnings) ? med.warnings : [];

  return (
    <div className="bg-slate-50 min-h-screen pb-10">
      {/* Header */}
      <div className="bg-white px-4 py-4 shadow-sm flex items-center justify-between sticky top-0 z-30 border-b border-blue-100">
        <h1 className="text-sm font-bold text-blue-600 flex items-center gap-2">
           TruthDose <span className="text-gray-400 font-normal truncate max-w-[150px]">| {result.productName}</span>
        </h1>
      </div>

      <div className="p-4 space-y-5 max-w-lg mx-auto">
        
        {/* Prescription Status Banner */}
        {med.requiresPrescription ? (
          <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-center gap-4 shadow-sm">
             <div className="bg-rose-100 p-3 rounded-full text-rose-600">
               <FileText size={24} strokeWidth={2.5} />
             </div>
             <div>
               <h2 className="text-rose-800 font-black text-lg uppercase tracking-wide">Prescription Required</h2>
               <p className="text-rose-700 text-sm font-medium">
                 {med.scheduleClassification || "Schedule H Drug"} • Cannot be bought OTC
               </p>
             </div>
          </div>
        ) : (
          <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex items-center gap-4">
             <div className="bg-emerald-100 p-3 rounded-full text-emerald-600">
               <CheckCircle size={24} />
             </div>
             <div>
               <h2 className="text-emerald-800 font-bold text-lg">Over-the-Counter</h2>
               <p className="text-emerald-700 text-sm">No prescription required.</p>
             </div>
          </div>
        )}

        {/* What does it do? */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-blue-100">
          <div className="flex items-start gap-3">
            <Activity className="text-blue-500 mt-1 shrink-0" size={24} />
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">What does it do?</h3>
              <p className="text-slate-800 text-xl font-bold leading-tight">
                {med.simpleUse || "Information not found"}
              </p>
              <p className="text-slate-500 text-sm mt-2 leading-relaxed border-t border-slate-100 pt-2">
                {result.summary}
              </p>
            </div>
          </div>
        </div>

        {/* Dosage Box */}
        <div className="bg-blue-600 text-white p-5 rounded-xl shadow-md flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-lg">
             <Pill size={20} className="text-white" />
          </div>
          <div>
            <h3 className="text-blue-100 text-xs font-bold uppercase">Dosage Strength</h3>
            <p className="text-lg font-bold">{med.dosageInfo}</p>
          </div>
        </div>

        {/* Main Ingredients (Active) */}
        <section>
          <h3 className="text-slate-800 font-bold text-lg mb-3 flex items-center gap-2">
            <ShieldCheck className="text-emerald-500" size={20} /> The Main Workers
          </h3>
          <div className="space-y-3">
            {activeIngredients.length > 0 ? activeIngredients.map((ing, idx) => (
              <div key={idx} className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm">
                <h4 className="font-bold text-slate-900 text-lg">{ing.name}</h4>
                <div className="mt-2 inline-block bg-emerald-50 text-emerald-700 px-3 py-1 rounded-lg text-sm font-medium">
                  {ing.description}
                </div>
              </div>
            )) : <p className="text-gray-400 text-sm text-center py-4 bg-white rounded-xl border border-dashed">No active ingredients detected.</p>}
          </div>
        </section>

        {/* Inactive Ingredients */}
        <section>
          <h3 className="text-slate-800 font-bold text-lg mb-3 flex items-center gap-2">
            <Layers className="text-slate-400" size={20} /> The Helpers (Inactive)
          </h3>
          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
            {inactiveIngredients.length > 0 ? inactiveIngredients.map((ing, idx) => (
              <div key={idx} className="p-3 flex items-center justify-between hover:bg-slate-50">
                <div>
                   <h4 className="font-semibold text-slate-700 text-sm">{ing.name}</h4>
                   <p className="text-[10px] text-slate-400 uppercase font-bold">{ing.role}</p>
                </div>
                <div className="text-xs text-slate-500 italic max-w-[40%] text-right">
                  {ing.description}
                </div>
              </div>
            )) : <div className="p-4 text-center text-gray-400 text-sm">No inactive ingredients listed.</div>}
          </div>
        </section>

        {/* Warnings */}
        {warnings.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl">
             <h3 className="text-amber-800 font-bold text-sm mb-2 flex items-center gap-2">
               <AlertCircle size={16} /> Important Warnings
             </h3>
             <ul className="list-disc list-inside text-sm text-amber-700 space-y-1">
               {warnings.map((w, i) => <li key={i}>{w}</li>)}
             </ul>
          </div>
        )}

        <Button fullWidth variant="outline" onClick={() => navigate('/scan')}>Scan Another</Button>
      </div>
    </div>
  );
};
