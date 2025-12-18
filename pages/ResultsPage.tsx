
import React from 'react';
import { useLocation, Navigate } from 'react-router-dom';
import { AnalysisResult } from '../types';
import { TruthBiteView } from '../components/TruthBiteView';
import { TruthDoseView } from '../components/TruthDoseView';
import { TruthGlowView } from '../components/TruthGlowView';

export const ResultsPage: React.FC = () => {
  const location = useLocation();
  
  // Retrieve result from location state
  const state = location.state as { result: AnalysisResult; hasFrontImage: boolean } | undefined;
  const result = state?.result;
  const hasFrontImage = state?.hasFrontImage ?? false;

  if (!result) {
    return <Navigate to="/" />;
  }

  // Router Logic based on Category
  if (result.category === 'MEDICINE') {
    return <TruthDoseView result={result} />;
  }

  if (result.category === 'BEAUTY') {
    return <TruthGlowView result={result} hasFrontImage={hasFrontImage} />;
  }

  // Default to Food / TruthBite
  return <TruthBiteView result={result} hasFrontImage={hasFrontImage} />;
};
