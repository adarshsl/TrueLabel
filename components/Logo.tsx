
import React, { useId } from 'react';

interface LogoProps {
  className?: string;
  variant?: 'TrueLabel' | 'TruthBite' | 'TruthDose' | 'TruthGlow';
}

export const Logo: React.FC<LogoProps> = ({ className = "w-10 h-10", variant = 'TrueLabel' }) => {
  const maskId = useId();
  
  let mainColor = "fill-gray-800"; // TrueLabel (Neutral)
  
  if (variant === 'TruthBite') mainColor = "fill-red-500";
  if (variant === 'TruthDose') mainColor = "fill-blue-500";
  if (variant === 'TruthGlow') mainColor = "fill-yellow-400";

  // TrueLabel uses a checkmark in a rounded box
  if (variant === 'TrueLabel') {
    return (
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <rect x="15" y="15" width="70" height="70" rx="20" className="fill-blue-600" />
        <path d="M35 50 L45 60 L65 40" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  // Sub-brands use the circular bite logo
  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <mask id={maskId}>
          <rect width="100" height="100" fill="white" />
          <circle cx="85" cy="15" r="22" fill="black" />
        </mask>
      </defs>
      <circle cx="50" cy="50" r="50" className={mainColor} mask={`url(#${maskId})`} />
      <path 
        d="M32 52 L48 68 L72 36" 
        stroke="white" 
        strokeWidth="10" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
    </svg>
  );
};
