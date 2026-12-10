// كل ما يخص الشركة والبلدان في مكان واحد. غيّر القيم هنا فقط.
export const config = {
  brandName: "FZA3HA",
  phone: "",
  email: "fza3ha10@gmail.com",
  whatsapp: "", // بالصيغة الدولية بدون +
  // وقت صلاة العيد الثابت (24 ساعة). اكتب null ليتحسب تلقائياً من الشروق + الدقائق التالية.
  eidPrayerTime: null as string | null,
  // صلاة العيد = الشروق + هذا العدد من الدقائق (تقريبي، والموعد الرسمي تعلنه الأوقاف)
  eidPrayerAfterSunriseMin: 20,
  // لكل بلد: طريقة الحساب، وتعديل بداية رمضان وعدد أيامه بعد إعلان الدولة.
  // ramadanStart بالشكل "2027-02-09"، و ramadanDays = 29 أو 30. اتركهم null للحساب التلقائي.
  countries: {
    EG: { method: 5, ramadanStart: null as string | null, ramadanDays: null as 29 | 30 | null, eidDate: null as string | null }, // الهيئة المصرية العامة للمساحة
    SA: { method: 4, ramadanStart: null as string | null, ramadanDays: null as 29 | 30 | null, eidDate: null as string | null }, // أم القرى
  },
  // أي مستخدم خارج مصر والسعودية (أو رفض تحديد الموقع) يشوف القاهرة
  defaultCity: { name: "القاهرة", lat: 30.0444, lon: 31.2357, cc: "EG" as "EG" | "SA" },
};

// رابط "تواصل معنا": على الموبايل يفتح تطبيق الإيميل، وعلى الكمبيوتر يفتح كتابة رسالة في جيميل (لأن mailto لا يعمل بدون برنامج إيميل)
export const contactHref = "https://fza3ha.github.io/";
