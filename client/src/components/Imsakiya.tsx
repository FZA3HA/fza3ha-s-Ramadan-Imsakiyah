import { useEffect, useState } from "react";
import { useRamadan, to12, todayIndex, countdown } from "@/lib/ramadanData";
import { config, contactHref } from "@/config";
import { ChevronRight, ChevronLeft, Crown } from "lucide-react";
import logoBg from "@/assets/logo.png";
import { motion, AnimatePresence } from "framer-motion";
import customRamadanBg from "@/assets/custom-ramadan-bg.jpg";

import headerLogo from "@/assets/header-logo.jpg";
import EidCard from "@/components/EidCard";
import cardBg from "@/assets/card-bg-v3.jpg";

export default function Imsakiya() {
  const { days, city, error } = useRamadan();
  const [picked, setPicked] = useState<number | null>(null);
  const [direction, setDirection] = useState(0);
  const [installEvt, setInstallEvt] = useState<any>(null);
  const [installed, setInstalled] = useState<boolean>(() => window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true);

  useEffect(() => {
    const onBefore = (e: any) => { e.preventDefault(); setInstallEvt(e); };
    const onInstalled = () => { setInstalled(true); setInstallEvt(null); };
    window.addEventListener("beforeinstallprompt", onBefore);
    window.addEventListener("appinstalled", onInstalled);
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
    }
    return () => { window.removeEventListener("beforeinstallprompt", onBefore); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  const doInstall = async () => {
    if (!installEvt) return;
    installEvt.prompt();
    try { await installEvt.userChoice; } catch {}
    setInstallEvt(null);
  };

  if (!days) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-slate-300 font-serif text-lg">
        {error ? "تعذر تحميل المواعيد، تأكد من الاتصال بالإنترنت" : "جاري تحميل المواعيد..."}
      </div>
    );
  }
  const currentIndex = picked ?? todayIndex(days);
  const setCurrentIndex = (n: number) => setPicked(n);
  const dayData = days[currentIndex];
  const isEid = dayData.day === 31;
  const cd = countdown(days);

  const handleNext = () => {
    if (currentIndex < days.length - 1) {
      setDirection(-1);
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setDirection(1);
      setCurrentIndex(currentIndex - 1);
    }
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 100 : -100,
      opacity: 0,
      scale: 0.95,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 100 : -100,
      opacity: 0,
      scale: 0.95,
    }),
  };

  return (
    <div className="min-h-screen flex flex-col items-center pt-8 p-4 font-sans text-white bg-black relative overflow-hidden">
      <div aria-hidden className="fixed inset-0 bg-contain bg-center bg-no-repeat opacity-25 pointer-events-none" style={{ backgroundImage: `url(${logoBg})` }} />
      <div className="w-full max-w-[400px] mb-4 relative z-10 rounded-2xl border border-white/30 bg-black/50 backdrop-blur px-4 py-3 flex items-center justify-center gap-3">
        <Crown className="w-8 h-8 text-slate-300" />
        <div className="text-center leading-tight flex-1">
          <div className="text-3xl font-black italic tracking-wider bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent" dir="ltr">{config.brandName}</div>
          <a href={contactHref} target="_blank" rel="noopener noreferrer" className="text-xs text-sky-200" >تواصل مع المطور</a>
        </div>
        {!installed && installEvt && (
          <button onClick={doInstall} className="shrink-0 text-[11px] font-bold px-3 py-2 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 transition-colors" aria-label="ثبّت التطبيق">
            ثبّت التطبيق
          </button>
        )}
      </div>
      <div className="w-full max-w-[400px] relative">
        {cd && (
          <div className="mb-4 rounded-2xl bg-black/50 border border-white/25 backdrop-blur p-3 text-center">
            <motion.div className="font-serif font-bold text-sky-200 text-lg" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>{cd.text}</motion.div>
            {cd.estimate && <div className="text-[11px] text-slate-300 mt-0.5">الموعد بالحساب الفلكي ويتأكد بإعلان دار الإفتاء</div>}
          </div>
        )}
        {/* Navigation Header */}
        <div className="bg-black/50 backdrop-blur border border-white/30 text-white rounded-2xl p-4 relative z-20 shadow-lg mb-4">
          <div className="flex justify-between items-center">
            <button 
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="p-2 hover:bg-white/10 rounded-full transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
            
            <div className="text-center">
              <h1 className="text-2xl font-serif font-bold mb-1 drop-shadow-md">
                {isEid ? "عيد الفطر" : `رمضان ${dayData.day}`}
              </h1>
              <div className="text-sm opacity-90 font-mono tracking-wide" dir="ltr">{dayData.date}</div>
              <div className="text-xs opacity-75 mt-0.5 font-serif">{dayData.dayName} · {city}</div>
            </div>

            <button 
              onClick={handleNext}
              disabled={currentIndex === days.length - 1}
              className="p-2 hover:bg-white/10 rounded-full transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Main Content Area with Page Flip */}
        <div className="relative overflow-hidden bg-black/60 rounded-2xl shadow-2xl h-[520px] ring-1 ring-white/30">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentIndex}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 200, damping: 25 },
                opacity: { duration: 0.2 }
              }}
              className="absolute inset-0 w-full h-full"
            >
               {isEid ? (
                 <EidCard sunrise={dayData.sunrise} />
               ) : (
                 <>
                   {/* Background Image Layer */}
                   <div className="absolute inset-0 bg-gradient-to-b from-zinc-900/80 to-black/90" />
                   
                   {/* Light Overlay for text readability if needed */}
                   <div className="absolute inset-0 bg-white/10" />

                   {/* Content */}
                   <div className="relative z-10 h-full flex flex-col justify-center px-6 py-4 space-y-2">
                      <PrayerRow label="الإمساك" time={dayData.imsak} />
                      <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent w-full" />
                      
                      <PrayerRow label="الفجر" time={dayData.fajr} highlight />
                      <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent w-full" />

                      <PrayerRow label="الشروق" time={dayData.sunrise} />
                      <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent w-full" />

                      <PrayerRow label="الظهر" time={dayData.dhuhr} />
                      <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent w-full" />

                      <PrayerRow label="العصر" time={dayData.asr} />
                      <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent w-full" />

                      <PrayerRow label="المغرب" time={dayData.maghrib} highlight />
                      <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent w-full" />

                      <PrayerRow label="العشاء" time={dayData.isha} />
                   </div>
                 </>
               )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Quote */}
        <div className="mt-6 w-full bg-black/50 backdrop-blur border border-white/25 rounded-2xl p-4 shadow-sm text-center">
           <p className="font-serif text-sky-200 text-lg font-medium">
             {isEid ? "عيدكم مبارك وكل عام وأنتم بخير" : '" رمضان شهر الخير والبركة "'}
           </p>
        </div>

        {/* Fixed Name/Phone tag (always visible) */}
        <div className="fixed bottom-4 left-4 z-50">
          <div className="bg-black/70 backdrop-blur border border-white/30 rounded-md px-2 py-1 shadow-sm">
            <div className="text-[11px] leading-tight text-white">
              <div className="font-semibold" data-testid="text-name">{config.brandName}</div>
              <a href={contactHref} target="_blank" rel="noopener noreferrer" className="font-medium text-sky-200 underline" data-testid="link-contact" >تواصل مع المطور</a>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

function PrayerRow({ label, time: t24, highlight = false }: { label: string, time: string, highlight?: boolean }) {
  const [time, period] = to12(t24);
  return (
    <div className={`flex justify-between items-center py-3.5 px-4 rounded-xl transition-all duration-300 group
      ${highlight 
        ? 'bg-white/10 border border-white/30' 
        : 'border border-transparent'
      }`}>
      
      {/* Time Side (LTR forced) */}
      <div className="flex items-baseline space-x-1.5 space-x-reverse font-mono text-lg font-medium tracking-wider text-white" dir="ltr">
         <span className="text-xs opacity-60 mr-1 font-sans font-bold text-slate-300">{period}</span>
         <span className="drop-shadow-none font-bold">{time}</span>
      </div>

      {/* Label Side */}
      <div className={`text-xl ${highlight ? 'text-sky-200 font-black' : 'text-slate-100 font-bold'} font-serif tracking-wide`}>
        {label}
      </div>
    </div>
  );
}
