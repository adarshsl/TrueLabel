
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Scan, ChevronRight, ChevronDown, CheckCircle, Pill, Sparkles, Utensils } from 'lucide-react';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { useLanguage } from '../contexts/LanguageContext';
import { Language } from '../types';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-slate-50">
      {/* Decorative background - Neutral/Blue for Trust */}
      <div className="absolute top-[-20%] right-[-20%] w-[80vw] h-[80vw] bg-blue-100 rounded-full blur-3xl opacity-30 z-0"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-slate-200 rounded-full blur-3xl opacity-30 z-0"></div>

      <div className="relative z-10 flex-1 flex flex-col px-6 pt-6">
        
        {/* Language Selector */}
        <div className="flex justify-end mb-4">
          <div className="relative group">
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="appearance-none bg-white/80 backdrop-blur-sm border border-slate-200 text-slate-700 font-semibold text-sm pl-4 pr-10 py-2 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-200 cursor-pointer"
            >
              {Object.values(Language).map((lang) => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
          </div>
        </div>

        {/* Header with TrueLabel Logo */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <Logo className="w-12 h-12" variant="TrueLabel" />
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">TrueLabel</h1>
          </div>
          <p className="text-slate-600 text-lg leading-relaxed">
            We don't judge. We explain.<br/>
            <span className="text-blue-600 font-medium">Ingredients, exposure, and disclosure.</span>
          </p>
        </div>

        {/* Category Cards */}
        <div className="space-y-3 mb-8">
          
          {/* Food */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-red-100 flex items-center gap-4">
            <div className="bg-red-100 p-2.5 rounded-full text-red-600 shrink-0">
              <Utensils size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">TruthBite</h3>
              <p className="text-xs text-slate-500">Food Labels & Sugar</p>
            </div>
          </div>

          {/* Medicine */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-blue-100 flex items-center gap-4">
            <div className="bg-blue-100 p-2.5 rounded-full text-blue-600 shrink-0">
              <Pill size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">TruthDose</h3>
              <p className="text-xs text-slate-500">Medicine & Excipients</p>
            </div>
          </div>

          {/* Beauty */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-yellow-100 flex items-center gap-4">
            <div className="bg-yellow-100 p-2.5 rounded-full text-yellow-600 shrink-0">
              <Sparkles size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">TruthGlow</h3>
              <p className="text-xs text-slate-500">Beauty & Ingredients</p>
            </div>
          </div>

        </div>

        {/* CTA */}
        <div className="mt-auto pb-8">
          <Button 
            fullWidth 
            onClick={() => navigate('/scan')}
            className="h-14 text-lg bg-slate-900 text-white hover:bg-slate-800 shadow-slate-200 shadow-lg"
          >
            <Scan className="mr-2" /> {t('startScanning')}
          </Button>
          <p className="text-center text-xs text-slate-400 mt-4">
            Automatically detects Food, Medicine, or Beauty products.
          </p>
        </div>
      </div>
    </div>
  );
};
