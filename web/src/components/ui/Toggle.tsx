import React from 'react';

// Component: The exact Toggle Switch from the image
export const Toggle = ({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) => (
  <div 
    className={`w-9 h-5 rounded-full relative cursor-pointer transition-colors duration-200 ease-in-out ${checked ? 'bg-slate-900' : 'bg-slate-200'}`}
    onClick={() => onChange(!checked)}
  >
    <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ease-in-out ${checked ? 'translate-x-4' : 'translate-x-0.5'}`}></div>
  </div>
);
