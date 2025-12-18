
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Scan, ChevronRight, ChevronDown, CheckCircle, Pill, Sparkles, Utensils, Zap } from 'lucide-react';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { useLanguage } from '../contexts/LanguageContext';
import { Language } from '../types';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col relative bg-[#FDFBF7]">
      {/* Background Decor */}
      <div className="absolute top-[-20%] left-[-20%] w-[80vw] h-[80vw] bg-amber-100 rounded-full blur-3xl opacity-20 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-blue-100 rounded-full blur-3xl opacity-20 pointer-events-none"></div>

      <div className="relative z-10 flex-1 flex flex-col px-6 pt-6">
        
        {/* Language Selector */}
        <div className="flex justify-end mb-8">
          <div className="relative group">
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="appearance-none bg-white/80 backdrop-blur-sm border border-slate-200 text-slate-700 font-semibold text-sm pl-4 pr-10 py-2 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-200 cursor-pointer transition-all hover:bg-white"
            >
              {Object.values(Language).map((lang) => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
          </div>
        </div>

        {/* Hero Section - Centered */}
        <div className="flex-1 flex flex-col items-center justify-center text-center -mt-10">
          <div className="mb-6 relative">
             <div className="absolute inset-0 bg-blue-200 blur-xl opacity-20 rounded-full"></div>
             <Logo className="w-24 h-24 relative z-10" variant="TrueLabel" />
          </div>
          
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-3">TrueLabel</h1>
          <p className="text-slate-600 text-lg leading-relaxed max-w-xs mx-auto mb-8">
            The all-in-one decoder for things you buy.
            <br/>
            <span className="text-sm opacity-60">We handle the rest.</span>
          </p>

          {/* Main Action - Prominent */}
          <div className="w-full max-w-xs relative group">
             {/* Glow Effect */}
             <div className="absolute -inset-1 bg-gradient-to-r from-emerald-400 via-blue-500 to-rose-500 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-500 animate-pulse"></div>
             
             <button 
                onClick={() => navigate('/scan')}
                className="relative w-full bg-slate-900 text-white h-16 rounded-xl flex items-center justify-center gap-3 text-lg font-bold shadow-xl hover:scale-[1.02] transition-transform active:scale-95"
             >
                <Scan size={24} className="text-emerald-400" />
                {t('startScanning')}
             </button>
             
             <div className="absolute -bottom-8 left-0 right-0 text-center">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-400 bg-white/50 px-2 py-1 rounded-full border border-slate-100">
                  <Zap size={10} className="text-amber-500 fill-amber-500" />
                  Auto-detects Category
                </span>
             </div>
          </div>
        </div>

        {/* Informational Sub-brand Grid */}
        <div className="mb-8 w-full max-w-sm mx-auto">
          <p className="text-center text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 opacity-70">
            One Scanner • Three Worlds
          </p>
          
          <div className="grid grid-cols-3 gap-3 opacity-90">
            {/* TruthBite */}
            <div className="bg-white p-3 rounded-xl border border-red-50 shadow-sm flex flex-col items-center gap-2 text-center grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-300">
               <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-500">
                 <Utensils size={16} />
               </div>
               <div>
                 <h3 className="text-xs font-bold text-slate-800 leading-none mb-1">TruthBite</h3>
                 <p className="text-[9px] text-slate-400 leading-none">Packaged Food</p>
               </div>
            </div>

            {/* TruthDose */}
            <div className="bg-white p-3 rounded-xl border border-blue-50 shadow-sm flex flex-col items-center gap-2 text-center grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-300">
               <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                 <Pill size={16} />
               </div>
               <div>
                 <h3 className="text-xs font-bold text-slate-800 leading-none mb-1">TruthDose</h3>
                 <p className="text-[9px] text-slate-400 leading-none">Medicine</p>
               </div>
            </div>

            {/* TruthGlow */}
            <div className="bg-white p-3 rounded-xl border border-yellow-50 shadow-sm flex flex-col items-center gap-2 text-center grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-300">
               <div className="w-8 h-8 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-500">
                 <Sparkles size={16} />
               </div>
               <div>
                 <h3 className="text-xs font-bold text-slate-800 leading-none mb-1">TruthGlow</h3>
                 <p className="text-[9px] text-slate-400 leading-none">Beauty</p>
               </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
