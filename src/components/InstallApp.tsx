import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallApp() {
  const { language } = useLanguage();
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [installed, setInstalled] = useState(() => window.matchMedia('(display-mode: standalone)').matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));

  useEffect(() => {
    const beforeInstall = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => { setInstalled(true); setPrompt(null); setShowHelp(false); };
    window.addEventListener('beforeinstallprompt', beforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', beforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) return null;
  const install = async () => {
    if (!prompt) { setShowHelp(true); return; }
    try {
      await prompt.prompt();
      await prompt.userChoice;
    } catch {
      setShowHelp(true);
    } finally {
      setPrompt(null);
    }
  };
  return <>
    <button type="button" onClick={install} className="min-h-10 self-start xl:self-auto inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-teal-200 bg-teal-50 text-teal-900 text-xs font-bold hover:bg-teal-100 cursor-pointer">
      <Download className="w-4 h-4" /> {language === 'en' ? 'Install app' : 'تثبيت التطبيق'}
    </button>
    {showHelp && <div role="dialog" aria-modal="true" aria-labelledby="install-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowHelp(false)}>
      <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl" onClick={event => event.stopPropagation()}>
        <div className="flex items-center justify-between gap-3"><h2 id="install-title" className="font-bold text-stone-900">{language === 'en' ? "Install Ahmed's clinic" : "تثبيت Ahmed's clinic"}</h2><button type="button" aria-label={language === 'en' ? 'Close' : 'إغلاق'} onClick={() => setShowHelp(false)}><X className="w-5 h-5" /></button></div>
        <p className="mt-3 text-sm leading-7 text-stone-700">{language === 'en' ? 'On iPhone or iPad, open this page in Safari, tap Share, then Add to Home Screen. On Android, use the browser menu and choose Install app or Add to Home screen. On a computer, use the install icon in the address bar or the browser menu.' : 'على الآيفون أو الآيباد: افتح الصفحة في Safari، واضغط مشاركة ثم إضافة إلى الشاشة الرئيسية. على أندرويد: افتح قائمة المتصفح واختر تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية. على اللابتوب: استخدم علامة التثبيت بجانب شريط العنوان أو من قائمة المتصفح.'}</p>
      </div>
    </div>}
  </>;
}
