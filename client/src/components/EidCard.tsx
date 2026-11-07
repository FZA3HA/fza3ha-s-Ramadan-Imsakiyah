import { config, contactHref } from "@/config";
import { eidPrayer } from "@/lib/ramadanData";
import logo from "@/assets/logo.png";
import calligraphy from "@/assets/eid-calligraphy.png";

export default function EidCard({ sunrise }: { sunrise: string }) {
  const [time, period] = eidPrayer(sunrise);
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-between py-4 px-4 text-white bg-gradient-to-b from-zinc-900/80 to-black/90">
      <img src={logo} alt={config.brandName} className="w-32 h-32 object-contain" />
      <img src={calligraphy} alt="عيد مبارك" className="w-44" />
      <div className="text-center leading-relaxed">
        <div className="text-sm opacity-80">أهنئكم بمناسبة</div>
        <div className="text-xl font-bold font-serif">حلول عيد الفطر المبارك</div>
        <div className="text-xs opacity-80">أعاده الله علينا باليمن والبركات</div>
      </div>
      <div className="flex items-center gap-3 font-bold">
        <span className="text-lg font-serif">صلاة العيد (تقريباً)</span>
        <span className="font-mono text-xl text-sky-200" dir="ltr">{time} {period}</span>
      </div>
      <div className="text-center leading-tight">
        <div className="text-2xl font-black italic tracking-wider bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent" dir="ltr">{config.brandName}</div>
        <a href={contactHref} target="_blank" rel="noopener noreferrer" className="text-xs text-sky-200" dir="ltr">{config.email}</a>
      </div>
    </div>
  );
}
