import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { VisitType } from '../types';

const options: { value: VisitType; ar: string; en: string }[] = [
  { value: 'examination', ar: 'كشف', en: 'Examination' },
  { value: 'return', ar: 'إعادة', en: 'Return visit' },
  { value: 'first_visit', ar: 'أول مرة', en: 'First visit' },
  { value: 'echo', ar: 'إيكو', en: 'Echo' },
  { value: 'consultation', ar: 'استشارة', en: 'Consultation' },
];

export function VisitTypeFields({ value, onChange }: { value: VisitType[]; onChange: (value: VisitType[]) => void }) {
  const { language } = useLanguage();
  return <fieldset className="rounded-lg border border-stone-300 p-3">
    <legend className="px-1 text-sm font-bold text-stone-900">{language === 'en' ? 'Visit type (select one or more)' : 'نوع الزيارة (يمكن اختيار أكثر من نوع)'}</legend>
    <div className="flex flex-wrap gap-x-4 gap-y-2">
      {options.map(option => <label key={option.value} className="inline-flex items-center gap-1.5 text-sm text-stone-800 cursor-pointer">
        <input type="checkbox" className="accent-teal-700" checked={value.includes(option.value)} onChange={e => onChange(e.target.checked ? [...value, option.value] : value.filter(item => item !== option.value))} />
        {language === 'en' ? option.en : option.ar}
      </label>)}
    </div>
  </fieldset>;
}

export function visitTypeLabel(value: VisitType[], language: 'ar' | 'en') {
  return options.filter(option => value.includes(option.value)).map(option => option[language]).join('، ');
}
