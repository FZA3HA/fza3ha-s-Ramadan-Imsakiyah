import { useEffect, useState } from "react";
import { addDays, format, differenceInCalendarDays } from "date-fns";
import { config } from "@/config";

export interface DayTimes {
  day: number; // 1..30، و31 = العيد
  date: string;
  dayName: string;
  imsak: string; fajr: string; sunrise: string;
  dhuhr: string; asr: string; maghrib: string; isha: string; // 24h "HH:mm"
}
interface Coords { lat: number; lon: number; name: string; cc: "EG" | "SA" }

const DAY_NAMES = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const pad = (n: number) => String(n).padStart(2, "0");
const fmt = (d: Date) => format(d, "dd-MM-yyyy");

function firstOf(month: number, from: Date, span: number): Date | null {
  const f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month: "numeric", day: "numeric" });
  for (let i = 0; i < span; i++) {
    const d = addDays(from, i);
    const p = f.formatToParts(d);
    if (p.find((x) => x.type === "month")?.value === String(month) && p.find((x) => x.type === "day")?.value === "1") return d;
  }
  return null;
}

// أقرب رمضان قادم: بدايته وعدد أيامه (29 أو 30) بالحساب الفلكي، مع إمكانية التعديل من config
function upcoming(cc: "EG" | "SA"): { start: Date; length: number } {
  const k = config.countries[cc];
  const now = new Date(), y = now.getFullYear();
  const pick = (yr: number) => {
    const s = firstOf(9, new Date(yr, 0, 1, 12), 366)!;
    const e = firstOf(10, addDays(s, 28), 4);
    return {
      start: k.ramadanStart ? new Date(k.ramadanStart + "T12:00:00") : s,
      length: k.ramadanDays ?? (e ? differenceInCalendarDays(e, s) : 30),
    };
  };
  const a = pick(y);
  return now <= addDays(a.start, a.length + 1) ? a : pick(y + 1);
}

const parse = (s: string) => { const [d, m, y] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };

export function countdown(days: DayTimes[]): { text: string; estimate: boolean } | null {
  const toStart = differenceInCalendarDays(parse(days[0].date), new Date());
  if (toStart > 1) return { text: `باقي ${toStart} يوم على رمضان`, estimate: true };
  if (toStart === 1) return { text: "رمضان غداً بإذن الله", estimate: true };
  const toEid = differenceInCalendarDays(parse(days[days.length - 1].date), new Date());
  if (toEid > 1) return { text: `باقي ${toEid} يوم على العيد`, estimate: false };
  if (toEid === 1) return { text: "العيد غداً بإذن الله", estimate: false };
  return null;
}

export function to12(t: string): [string, string] {
  if (t === "-") return ["-", ""];
  const [h, m] = t.split(":").map(Number);
  return [`${h % 12 || 12}:${pad(m)}`, h >= 12 ? "PM" : "AM"];
}

export function eidPrayer(sunrise: string): [string, string] {
  if (config.eidPrayerTime) return to12(config.eidPrayerTime);
  const [h, m] = sunrise.split(":").map(Number);
  const t = h * 60 + m + config.eidPrayerAfterSunriseMin;
  return to12(`${Math.floor(t / 60)}:${pad(t % 60)}`);
}

export function todayIndex(days: DayTimes[]): number {
  const i = days.findIndex((d) => d.date === fmt(new Date()));
  return i < 0 ? 0 : i;
}

async function loadRamadan(c: Coords): Promise<DayTimes[]> {
  const { start, length } = upcoming(c.cc);
  const key = `imsakiya:${format(start, "yyyy-MM-dd")}:${c.cc}:${length}:${c.lat.toFixed(2)},${c.lon.toFixed(2)}`;
  try { const hit = localStorage.getItem(key); if (hit) return JSON.parse(hit); } catch {}

  const months = new Set([0, length].map((n) => { const d = addDays(start, n); return `${d.getFullYear()}/${d.getMonth() + 1}`; }));
  const byDate: Record<string, any> = {};
  await Promise.all([...months].map(async (m) => {
    const r = await fetch(`https://api.aladhan.com/v1/calendar/${m}?latitude=${c.lat}&longitude=${c.lon}&method=${config.countries[c.cc].method}`);
    if (!r.ok) throw new Error("api");
    for (const e of (await r.json()).data) byDate[e.date.gregorian.date] = e.timings;
  }));

  const days: DayTimes[] = [];
  for (let i = 0; i <= length; i++) {
    const d = addDays(start, i);
    const t = byDate[fmt(d)];
    if (!t) throw new Error("missing");
    const c5 = (k: string) => (i === length && k !== "Sunrise" ? "-" : String(t[k]).slice(0, 5));
    days.push({
      day: i === length ? 31 : i + 1, date: fmt(d), dayName: DAY_NAMES[d.getDay()],
      imsak: c5("Imsak"), fajr: c5("Fajr"), sunrise: c5("Sunrise"),
      dhuhr: c5("Dhuhr"), asr: c5("Asr"), maghrib: c5("Maghrib"), isha: c5("Isha"),
    });
  }
  try { localStorage.setItem(key, JSON.stringify(days)); } catch {}
  return days;
}

async function locate(): Promise<Coords> {
  const pos = await new Promise<GeolocationPosition | null>((res) => {
    if (!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition(res, () => res(null), { timeout: 8000, maximumAge: 86400000 });
  });
  if (!pos) return config.defaultCity;
  const { latitude: lat, longitude: lon } = pos.coords;
  try {
    const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=ar`);
    const j = await r.json();
    if (j.countryCode !== "EG" && j.countryCode !== "SA") return config.defaultCity;
    return { lat, lon, name: j.city || j.locality || "موقعك", cc: j.countryCode as "EG" | "SA" };
  } catch {
    return config.defaultCity;
  }
}

export function useRamadan() {
  const [s, setS] = useState<{ days: DayTimes[] | null; city: string; error: boolean }>({ days: null, city: config.defaultCity.name, error: false });
  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const c = await locate();
        const days = await loadRamadan(c);
        if (!off) setS({ days, city: c.name, error: false });
      } catch { if (!off) setS((p) => ({ ...p, error: true })); }
    })();
    return () => { off = true; };
  }, []);
  return s;
}
