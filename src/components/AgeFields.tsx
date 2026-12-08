import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

type Parts = { years: string; months: string; days: string };

// Keep the existing string storage so old records and printouts remain compatible.
function parseAge(value: string): Parts | null {
  const normalized = value.trim().replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  if (!normalized) return { years: '', months: '', days: '' };
  if (/^\d+$/.test(normalized)) return { years: normalized, months: '', days: '' };
  const parts: Parts = { years: '', months: '', days: '' };
  const regex = /(\d+)\s*(سنة|سنوات|عام|year(?:s)?|شهر|شهور|month(?:s)?|يوم|أيام|day(?:s)?)/gi;
  let remainder = normalized;
  for (const match of normalized.matchAll(regex)) {
    const unit = match[2].toLowerCase();
    const key = /^(سنة|سنوات|عام|year)/.test(unit) ? 'years' : /^(شهر|شهور|month)/.test(unit) ? 'months' : 'days';
    if (parts[key]) return null;
    parts[key] = match[1];
    remainder = remainder.replace(match[0], '');
  }
  return remainder.replace(/[\s،,]+/g, '') ? null : parts;
}

export function AgeFields({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { language } = useLanguage();
  const parts = parseAge(value);
  const fields = [
    { key: 'days' as const, ar: 'يوم', en: 'Days', max: 30 },
    { key: 'months' as const, ar: 'شهر', en: 'Months', max: 11 },
    { key: 'years' as const, ar: 'سنة', en: 'Years', max: 150 },
  ];
  return <div className="min-w-0 w-full space-y-1">
    {parts === null && <div className="text-xs text-amber-800">
      {language === 'en' ? 'Existing age (edit to replace):' : 'العمر المسجل سابقاً (عدّله لاستبداله):'}
      <input aria-label={language === 'en' ? 'Existing age' : 'العمر المسجل سابقاً'} className="w-full border rounded p-1" value={value} onChange={e => onChange(e.target.value)} />
    </div>}
    <div className="grid grid-cols-3 gap-1">
      {fields.map(field => <label key={field.key} className="min-w-0 text-xs text-stone-600">
        {language === 'en' ? field.en : field.ar}
        <input type="number" min="0" max={field.max} step="1" inputMode="numeric" value={parts?.[field.key] ?? ''}
          onChange={e => {
            const raw = e.target.value;
            if (raw !== '' && (!/^\d+$/.test(raw) || Number(raw) > field.max)) return;
            const next = { ...(parts || { years: '', months: '', days: '' }), [field.key]: raw };
            onChange([next.years && `${next.years} سنة`, next.months && `${next.months} شهر`, next.days && `${next.days} يوم`].filter(Boolean).join(' '));
          }} className="block w-full min-w-0 rounded border border-stone-300 bg-white px-1 py-1 text-sm text-stone-900" />
      </label>)}
    </div>
  </div>;
}
